import Submission from "../models/Submission.js";
import crypto from "crypto";
import { v2 as cloudinary } from "cloudinary";

import {
    sendSubmissionNotification,
} from "../utils/emailService.js";

// ==========================================
// HELPER: CLOUDINARY FILE CLEANUP
// ==========================================

const deleteCloudinaryFile = async (publicId) => {

    if (!publicId) return;

    try {

        await cloudinary.uploader.destroy(publicId, {
            resource_type: "raw",
        });

    } catch (error) {

        console.error(
            "Cloudinary cleanup error:",
            error.message
        );
    }
};

// ==========================================
// HELPER: PUBLIC RESPONSE CACHING
// ==========================================

const setPublicCache = (res) => {

    res.set(
        "Cache-Control",
        "public, max-age=60, stale-while-revalidate=120"
    );
};

// ==========================================
// HELPER: SAFE SEARCH REGEX
// ==========================================

const escapeRegex = (value) => {

    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// ==========================================
// 1. CREATE RESEARCH PAPER SUBMISSION
// WITH EMAIL NOTIFICATION
// ==========================================

const createSubmission = async (req, res) => {

    let uploadedPublicId = null;

    try {

        const {
            title,
            authorName,
            email,
            phone,
            institution,
            department,
            category,
            abstract,
            keywords,
        } = req.body;

        // ==================================
        // REQUIRED FIELD VALIDATION
        // ==================================

        const requiredFields = {
            title,
            authorName,
            category,
            abstract,
            keywords,
        };

        for (const [field, value] of Object.entries(requiredFields)) {

            if (
                typeof value !== "string" ||
                !value.trim()
            ) {

                if (req.file?.filename) {
                    void deleteCloudinaryFile(req.file.filename);
                }

                return res.status(400).json({

                    success: false,

                    message: `${field} is required.`,
                });
            }
        }

        // ==================================
        // OPTIONAL FIELD VALIDATION
        // ==================================

        const optionalFields = {
            email,
            phone,
            institution,
            department,
        };

        for (const [field, value] of Object.entries(optionalFields)) {

            if (
                value !== undefined &&
                value !== null &&
                typeof value !== "string"
            ) {

                if (req.file?.filename) {
                    void deleteCloudinaryFile(req.file.filename);
                }

                return res.status(400).json({

                    success: false,

                    message: `Invalid ${field}.`,
                });
            }
        }

        // ==================================
        // EMAIL VALIDATION
        // ==================================

        const normalizedEmail =
            email?.trim().toLowerCase() || "";

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            normalizedEmail &&
            !emailRegex.test(normalizedEmail)
        ) {

            if (req.file?.filename) {
                void deleteCloudinaryFile(req.file.filename);
            }

            return res.status(400).json({

                success: false,

                message: "Please provide a valid email address.",
            });
        }

        // ==================================
        // MANUSCRIPT VALIDATION
        // ==================================

        if (!req.file) {

            return res.status(400).json({

                success: false,

                message: "Please upload your research paper.",
            });
        }

        const {
            path: cloudinaryUrl,
            filename: cloudinaryPublicId,
            originalname,
            mimetype,
            size,
            format,
        } = req.file;

        uploadedPublicId = cloudinaryPublicId;

        if (
            !cloudinaryUrl ||
            !cloudinaryPublicId
        ) {

            void deleteCloudinaryFile(uploadedPublicId);

            return res.status(400).json({

                success: false,

                message: "Manuscript upload failed. Please try again.",
            });
        }

        // ==================================
        // GENERATE UNIQUE SUBMISSION ID
        // ==================================

        const submissionId =
            `IMRJ-${new Date().getFullYear()}-${crypto
                .randomUUID()
                .slice(0, 6)
                .toUpperCase()}`;

        // ==================================
        // SAVE SUBMISSION TO MONGODB
        // ==================================

        const submission = await Submission.create({

            submissionId,

            title: title.trim(),

            authorName: authorName.trim(),

            email: normalizedEmail,

            phone: phone?.trim() || "",

            institution: institution?.trim() || "",

            department: department?.trim() || "",

            category: category.trim(),

            abstract: abstract.trim(),

            keywords: keywords.trim(),

            paperFile: {

                originalName: originalname,

                publicId: cloudinaryPublicId,

                storedName: cloudinaryPublicId,

                path: cloudinaryUrl,

                url: cloudinaryUrl,

                mimetype,

                size,

                resourceType: "raw",

                format: format || "pdf",
            },

            status: "Pending",

            publishedAt: null,
        });

        // ==================================
        // DATABASE SAVE SUCCESSFUL
        // ==================================

        uploadedPublicId = null;

        // ==================================
        // SEND EMAIL NOTIFICATION
        // NON-BLOCKING
        // ==================================

        void sendSubmissionNotification(submission)
            .then(() => {

                console.log(
                    `IMRJ notification sent: ${submissionId}`
                );

            })
            .catch((error) => {

                console.error(
                    "IMRJ email notification failed:",
                    error.message
                );

            });

        // ==================================
        // RETURN SUCCESS RESPONSE
        // ==================================

        return res.status(201).json({

            success: true,

            message: "Research paper submitted successfully!",

            submission: {

                submissionId: submission.submissionId,

                title: submission.title,

                authorName: submission.authorName,

                email: submission.email,

                status: submission.status,

                createdAt: submission.createdAt,
            },
        });

    } catch (error) {

        // ==================================
        // CLOUDINARY CLEANUP ON FAILURE
        // ==================================

        if (uploadedPublicId) {

            void deleteCloudinaryFile(uploadedPublicId);
        }

        console.error(
            "Submission Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message: "Something went wrong while submitting your paper.",
        });
    }
};

// ==========================================
// 2. GET ALL SUBMISSIONS (ADMIN)
// SEARCH + PAGINATION
// ==========================================

const getAllSubmissions = async (req, res) => {

    try {

        const {
            status,
            search,
            page = 1,
            limit = 10,
        } = req.query;

        const filter = {};

        if (status && status !== "All") {
            filter.status = status;
        }

        if (search?.trim()) {

            const searchRegex = new RegExp(
                escapeRegex(search.trim()),
                "i"
            );

            filter.$or = [

                { title: searchRegex },

                { authorName: searchRegex },

                { email: searchRegex },

                { submissionId: searchRegex },
            ];
        }

        const pageNumber = Math.max(
            1,
            parseInt(page, 10) || 1
        );

        const pageSize = Math.min(
            100,
            Math.max(1, parseInt(limit, 10) || 10)
        );

        const skip = (pageNumber - 1) * pageSize;

        const [total, submissions] = await Promise.all([

            Submission.countDocuments(filter),

            Submission.find(filter)

                .select("-paperFile.path -paperFile.url")

                .sort({
                    createdAt: -1,
                    _id: -1,
                })

                .skip(skip)

                .limit(pageSize)

                .lean(),
        ]);

        return res.status(200).json({

            success: true,

            total,

            currentPage: pageNumber,

            totalPages: Math.ceil(total / pageSize),

            submissions,
        });

    } catch (error) {

        console.error(
            "Get Submissions Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message: "Unable to fetch submissions.",
        });
    }
};

// ==========================================
// 3. GET SINGLE SUBMISSION (ADMIN)
// ==========================================

const getSubmissionById = async (req, res) => {

    try {

        const submission = await Submission.findById(
            req.params.id
        ).lean();

        if (!submission) {

            return res.status(404).json({

                success: false,

                message: "Submission not found.",
            });
        }

        return res.status(200).json({

            success: true,

            submission,
        });

    } catch (error) {

        console.error(
            "Get Submission Error:",
            error
        );

        return res.status(400).json({

            success: false,

            message: "Invalid submission ID.",
        });
    }
};

// ==========================================
// 4. DOWNLOAD MANUSCRIPT (ADMIN)
// ==========================================

const downloadSubmission = async (req, res) => {

    try {

        const submission = await Submission.findById(
            req.params.id
        )
            .select("paperFile")
            .lean();

        if (!submission) {

            return res.status(404).json({

                success: false,

                message: "Submission not found.",
            });
        }

        const fileUrl =
            submission.paperFile?.url ||
            submission.paperFile?.path;

        if (!fileUrl) {

            return res.status(404).json({

                success: false,

                message: "Manuscript URL not found.",
            });
        }

        return res.redirect(302, fileUrl);

    } catch (error) {

        console.error(
            "Download Submission Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message: "Unable to access manuscript.",
        });
    }
};

// ==========================================
// 5. UPDATE SUBMISSION STATUS (ADMIN)
// ==========================================

const updateSubmissionStatus = async (req, res) => {

    try {

        const { status } = req.body;

        const { id } = req.params;

        const allowedStatuses = [

            "Pending",

            "Under Review",

            "Revision Required",

            "Accepted",

            "Rejected",
        ];

        if (!allowedStatuses.includes(status)) {

            return res.status(400).json({

                success: false,

                message: "Invalid submission status.",
            });
        }

        const existingSubmission = await Submission.findById(id);

        if (!existingSubmission) {

            return res.status(404).json({

                success: false,

                message: "Submission not found.",
            });
        }

        if (status === "Accepted") {

            const publicationDate =
                existingSubmission.publishedAt ||
                existingSubmission.publicationDate ||
                new Date();

            existingSubmission.publishedAt = publicationDate;

            existingSubmission.publicationDate = publicationDate;

        } else {

            existingSubmission.publishedAt = null;

            existingSubmission.publicationDate = null;
        }

        existingSubmission.status = status;

        await existingSubmission.save();

        return res.status(200).json({

            success: true,

            message:
                status === "Accepted"
                    ? "Research paper accepted and published successfully!"
                    : "Submission status updated successfully.",

            submission: existingSubmission,
        });

    } catch (error) {

        console.error(
            "Update Status Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message: "Unable to update submission status.",
        });
    }
};

// ==========================================
// 6. GET CURRENT ISSUE PAPERS (PUBLIC)
// ==========================================

const getCurrentIssuePapers = async (req, res) => {

    try {

        const papers = await Submission.find({

            status: "Accepted",

            publishedAt: { $ne: null },

        })
            .select(
                "-email -phone -institution -department -paperFile"
            )
            .sort({

                publishedAt: -1,

                _id: -1,
            })
            .lean();

        setPublicCache(res);

        return res.status(200).json({

            success: true,

            count: papers.length,

            papers,
        });

    } catch (error) {

        console.error(
            "Current Issue Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message: "Unable to fetch current issue papers.",
        });
    }
};

// ==========================================
// 7. GET PUBLISHED PAPERS (ARCHIVES)
// SUPPORTS YEAR FILTERING
// ==========================================

const getArchivePapers = async (req, res) => {

    try {

        const { year } = req.query;

        const filter = {

            status: "Accepted",

            publishedAt: { $ne: null },
        };

        if (year !== undefined) {

            if (!/^\d{4}$/.test(year)) {

                return res.status(400).json({

                    success: false,

                    message: "Invalid archive year.",
                });
            }

            const selectedYear = Number(year);

            if (
                selectedYear < 1900 ||
                selectedYear > 9999
            ) {

                return res.status(400).json({

                    success: false,

                    message: "Invalid archive year.",
                });
            }

            const startDate = new Date(
                selectedYear,
                0,
                1
            );

            const endDate = new Date(
                selectedYear + 1,
                0,
                1
            );

            filter.publishedAt = {

                $gte: startDate,

                $lt: endDate,
            };
        }

        const papers = await Submission.find(filter)

            .select(
                "-email -phone -institution -department -paperFile"
            )

            .sort({

                publishedAt: -1,

                _id: -1,
            })

            .lean();

        setPublicCache(res);

        return res.status(200).json({

            success: true,

            count: papers.length,

            papers,
        });

    } catch (error) {

        console.error(
            "Archive Papers Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message: "Unable to fetch publication archives.",
        });
    }
};

// ==========================================
// 8. VIEW / DOWNLOAD PUBLISHED PAPER
// ==========================================

const downloadPublishedPaper = async (req, res) => {

    try {

        const submission = await Submission.findOne({

            _id: req.params.id,

            status: "Accepted",

            publishedAt: { $ne: null },

        })
            .select("paperFile")
            .lean();

        if (!submission) {

            return res.status(404).json({

                success: false,

                message: "Published paper not found.",
            });
        }

        const fileUrl =
            submission.paperFile?.url ||
            submission.paperFile?.path;

        if (!fileUrl) {

            return res.status(404).json({

                success: false,

                message: "Published paper URL is missing.",
            });
        }

        return res.redirect(302, fileUrl);

    } catch (error) {

        console.error(
            "Published Paper Access Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message: "Unable to access published paper.",
        });
    }
};

// ==========================================
// 9. EXPORT ALL CONTROLLERS
// ==========================================

export {

    createSubmission,

    getAllSubmissions,

    getSubmissionById,

    downloadSubmission,

    updateSubmissionStatus,

    getCurrentIssuePapers,

    downloadPublishedPaper,

    getArchivePapers,
};