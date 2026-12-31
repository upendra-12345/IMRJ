import mongoose from "mongoose";
import Ebook from "../models/Ebook.js";

import {
    deleteCloudinaryFile,
} from "../middleware/ebookUploadmiddleware.js";

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const isValidId = (id) =>
    mongoose.Types.ObjectId.isValid(id);

const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const createError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// ==========================================
// PARSE PUBLICATION DATE
// ==========================================

const parsePublicationDate = (value) => {
    if (!value || typeof value !== "string") {
        throw createError("Publication date is required.");
    }

    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (!match) {
        throw createError(
            "Invalid publication date. Use YYYY-MM-DD format."
        );
    }

    const [, year, month, day] = match;

    const date = new Date(
        Date.UTC(
            Number(year),
            Number(month) - 1,
            Number(day)
        )
    );

    if (
        date.getUTCFullYear() !== Number(year) ||
        date.getUTCMonth() !== Number(month) - 1 ||
        date.getUTCDate() !== Number(day)
    ) {
        throw createError("Invalid publication date.");
    }

    const today = new Date();

    const todayUTC = Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth(),
        today.getUTCDate()
    );

    if (date.getTime() > todayUTC) {
        throw createError(
            "Publication date cannot be in the future."
        );
    }

    return date;
};

// ==========================================
// PARSE AUTHOR
// ==========================================

const parseAuthor = (author) => {
    if (typeof author === "string") {
        try {
            author = JSON.parse(author);
        } catch {
            throw createError("Invalid author information.");
        }
    }

    if (
        !author ||
        typeof author !== "object" ||
        Array.isArray(author)
    ) {
        throw createError("Valid author information is required.");
    }

    if (
        typeof author.name !== "string" ||
        !author.name.trim()
    ) {
        throw createError("Author name is required.");
    }

    return {
        ...author,
        name: author.name.trim(),
    };
};

// ==========================================
// PARSE KEYWORDS
// ==========================================

const parseKeywords = (keywords) => {
    if (
        keywords === undefined ||
        keywords === null ||
        keywords === ""
    ) {
        return [];
    }

    let parsed = keywords;

    if (typeof parsed === "string") {
        try {
            const json = JSON.parse(parsed);

            if (Array.isArray(json)) {
                parsed = json;
            }
        } catch {
            // Comma-separated fallback
        }

        if (typeof parsed === "string") {
            parsed = parsed.split(",");
        }
    }

    if (!Array.isArray(parsed)) {
        throw createError("Invalid keywords.");
    }

    return [
        ...new Set(
            parsed
                .filter((item) => typeof item === "string")
                .map((item) => item.trim().toLowerCase())
                .filter(Boolean)
        ),
    ];
};

// ==========================================
// PARSE BOOLEAN
// ==========================================

const parseBoolean = (value) => {
    if (value === true || value === "true") return true;
    if (value === false || value === "false") return false;

    throw createError("Invalid boolean value.");
};

// ==========================================
// GET UPLOADED FILE
// ==========================================

const getUploadedFile = (files, fieldName) => {
    if (!files) return null;

    if (Array.isArray(files[fieldName])) {
        return files[fieldName][0] || null;
    }

    return files[fieldName] || null;
};

// ==========================================
// CLOUDINARY FILE DATA
// ==========================================

const getFileData = (file) => {
    if (!file) return null;

    const url = file.path || file.secure_url;

    const publicId = file.filename || file.public_id;

    if (!url || !publicId) {
        throw new Error("Invalid Cloudinary upload response.");
    }

    return {
        url,
        publicId,
    };
};

// ==========================================
// CLOUDINARY DELETION
// ==========================================

const removeCloudinaryFile = async (
    publicId,
    resourceType = "image"
) => {
    if (!publicId) return;

    try {
        return await deleteCloudinaryFile(
            publicId,
            resourceType
        );
    } catch (error) {
        console.error(
            "Cloudinary cleanup failed:",
            publicId,
            error.message
        );

        return null;
    }
};

// ==========================================
// CLEANUP NEW UPLOADS
// ==========================================

const cleanupUploadedFiles = async (files) => {
    const resources = [
        { file: getUploadedFile(files, "ebook"), type: "raw" },
        { file: getUploadedFile(files, "cover"), type: "image" },
        { file: getUploadedFile(files, "authorImage"), type: "image" },
    ];

    await Promise.all(
        resources.map(({ file, type }) => {
            if (!file) return Promise.resolve();

            const publicId = file.filename || file.public_id;

            return removeCloudinaryFile(publicId, type);
        })
    );
};

// ==========================================
// ERROR HANDLER
// ==========================================

const handleControllerError = (res, error, operation) => {
    console.error(`${operation} error:`, error);

    if (
        error.name === "ValidationError" ||
        error.name === "CastError"
    ) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }

    return res.status(error.statusCode || 500).json({
        success: false,
        message: error.statusCode
            ? error.message
            : "An unexpected server error occurred.",
    });
};

// ==========================================
// 1. CREATE EBOOK
// ==========================================

export const createEbook = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            publisher,
            publicationDate,
            language,
            isbn,
            doi,
            keywords,
            status,
            isFeatured,
        } = req.body;

        const files = req.files || {};

        const pdfFile = getUploadedFile(files, "ebook");
        const coverFile = getUploadedFile(files, "cover");
        const authorFile = getUploadedFile(files, "authorImage");

        if (!pdfFile) {
            throw createError("Ebook PDF is required.");
        }

        const author = parseAuthor(req.body.author);

        const parsedDate = parsePublicationDate(publicationDate);

        const parsedKeywords = parseKeywords(keywords);

        const pdf = getFileData(pdfFile);
        const cover = getFileData(coverFile);
        const authorImage = getFileData(authorFile);

        const ebook = await Ebook.create({
            title,
            description,
            category,

            author: {
                ...author,
                image: authorImage || author.image || {},
            },

            publisher,

            publicationDate: parsedDate,

            publicationYear: parsedDate.getUTCFullYear(),

            language,
            isbn,
            doi,

            keywords: parsedKeywords,

            coverImage: cover || {},

            pdf: {
                ...pdf,
                format: "pdf",
                size: pdfFile.bytes || pdfFile.size || 0,
            },

            status:
                status === "Published"
                    ? "Published"
                    : "Draft",

            isFeatured:
                isFeatured === true ||
                isFeatured === "true",
        });

        return res.status(201).json({
            success: true,
            message: "Ebook created successfully.",
            ebook,
        });

    } catch (error) {
        await cleanupUploadedFiles(req.files);

        return handleControllerError(
            res,
            error,
            "Create ebook"
        );
    }
};

// ==========================================
// 2. GET ALL PUBLISHED EBOOKS
// ==========================================

export const getPublishedEbooks = async (req, res) => {
    try {
        const {
            search,
            category,
            page = 1,
            limit = 50,
        } = req.query;

        const currentPage = Math.max(
            1,
            parseInt(page, 10) || 1
        );

        const pageSize = Math.min(
            100,
            Math.max(1, parseInt(limit, 10) || 50)
        );

        const filter = {
            status: "Published",
            publicationDate: {
                $exists: true,
                $ne: null,
            },
        };

        if (category?.trim()) {
            filter.category = category.trim();
        }

        if (search?.trim()) {
            const regex = new RegExp(
                escapeRegex(search.trim()),
                "i"
            );

            filter.$or = [
                { title: regex },
                { description: regex },
                { category: regex },
                { "author.name": regex },
                { keywords: regex },
            ];
        }

        const [ebooks, total] = await Promise.all([
            Ebook.find(filter)
                .select("-pdf.publicId")
                .sort({
                    publicationDate: -1,
                    createdAt: -1,
                })
                .skip((currentPage - 1) * pageSize)
                .limit(pageSize)
                .lean(),

            Ebook.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            ebooks,

            pagination: {
                total,
                page: currentPage,
                limit: pageSize,
                totalPages: Math.ceil(total / pageSize),
                hasNextPage: currentPage * pageSize < total,
                hasPrevPage: currentPage > 1,
            },
        });

    } catch (error) {
        return handleControllerError(
            res,
            error,
            "Get published ebooks"
        );
    }
};

// ==========================================
// 3. GET ALL EBOOKS (ADMIN)
// ==========================================

export const getAllEbooks = async (req, res) => {
    try {
        const {
            search,
            category,
            status,
            page = 1,
            limit = 15,
        } = req.query;

        const currentPage = Math.max(
            1,
            parseInt(page, 10) || 1
        );

        const pageSize = Math.min(
            100,
            Math.max(1, parseInt(limit, 10) || 15)
        );

        const filter = {};

        if (
            status &&
            ["Draft", "Published"].includes(status)
        ) {
            filter.status = status;
        }

        if (category?.trim()) {
            filter.category = category.trim();
        }

        if (search?.trim()) {
            const regex = new RegExp(
                escapeRegex(search.trim()),
                "i"
            );

            filter.$or = [
                { title: regex },
                { description: regex },
                { category: regex },
                { "author.name": regex },
                { publisher: regex },
                { isbn: regex },
                { doi: regex },
                { keywords: regex },
            ];
        }

        const [ebooks, total] = await Promise.all([
            Ebook.find(filter)
                .sort({
                    publicationDate: -1,
                    createdAt: -1,
                })
                .skip((currentPage - 1) * pageSize)
                .limit(pageSize)
                .lean(),

            Ebook.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            ebooks,

            pagination: {
                total,
                page: currentPage,
                limit: pageSize,
                totalPages: Math.ceil(total / pageSize),
            },
        });

    } catch (error) {
        return handleControllerError(
            res,
            error,
            "Get all ebooks"
        );
    }
};

// ==========================================
// 4. GET SINGLE PUBLISHED EBOOK
// ==========================================

export const getEbookById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ebook ID.",
            });
        }

        const ebook = await Ebook.findOne({
            _id: id,
            status: "Published",
        })
            .select("-pdf.publicId")
            .lean();

        if (!ebook) {
            return res.status(404).json({
                success: false,
                message: "Ebook not found.",
            });
        }

        return res.status(200).json({
            success: true,
            ebook,
        });

    } catch (error) {
        return handleControllerError(
            res,
            error,
            "Get ebook"
        );
    }
};

// ==========================================
// 5. GET SINGLE EBOOK (ADMIN)
// ==========================================

export const getAdminEbookById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ebook ID.",
            });
        }

        const ebook = await Ebook.findById(id).lean();

        if (!ebook) {
            return res.status(404).json({
                success: false,
                message: "Ebook not found.",
            });
        }

        return res.status(200).json({
            success: true,
            ebook,
        });

    } catch (error) {
        return handleControllerError(
            res,
            error,
            "Get admin ebook"
        );
    }
};

// ==========================================
// 6. UPDATE EBOOK
// ==========================================

export const updateEbook = async (req, res) => {
    const files = req.files || {};

    const newFiles = [];
    const oldFiles = [];

    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            throw createError("Invalid ebook ID.", 400);
        }

        const ebook = await Ebook.findById(id);

        if (!ebook) {
            throw createError("Ebook not found.", 404);
        }

        const pdfFile = getUploadedFile(files, "ebook");
        const coverFile = getUploadedFile(files, "cover");
        const authorFile = getUploadedFile(files, "authorImage");

        const updateData = {};

        // ==================================
        // TEXT FIELDS
        // ==================================

        const allowedFields = [
            "title",
            "description",
            "category",
            "publisher",
            "language",
            "isbn",
            "doi",
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        // ==================================
        // PUBLICATION DATE AND YEAR
        // ==================================

        if (req.body.publicationDate !== undefined) {
            const parsedDate = parsePublicationDate(
                req.body.publicationDate
            );

            updateData.publicationDate = parsedDate;

            updateData.publicationYear =
                parsedDate.getUTCFullYear();

        } else {
            // Preserve existing publication date/year
            updateData.publicationYear =
                ebook.publicationDate
                    ? new Date(ebook.publicationDate).getUTCFullYear()
                    : ebook.publicationYear;
        }

        // ==================================
        // STATUS
        // ==================================

        if (req.body.status !== undefined) {
            if (
                !["Draft", "Published"].includes(req.body.status)
            ) {
                throw createError("Invalid ebook status.");
            }

            updateData.status = req.body.status;
        }

        // ==================================
        // FEATURED
        // ==================================

        if (req.body.isFeatured !== undefined) {
            updateData.isFeatured = parseBoolean(
                req.body.isFeatured
            );
        }

        // ==================================
        // AUTHOR
        // ==================================

        if (req.body.author !== undefined) {
            const author = parseAuthor(req.body.author);

            updateData.author = {
                ...ebook.author.toObject(),
                ...author,
                image: ebook.author.image,
            };
        }

        // ==================================
        // KEYWORDS
        // ==================================

        if (req.body.keywords !== undefined) {
            updateData.keywords = parseKeywords(
                req.body.keywords
            );
        }

        // ==================================
        // PDF
        // ==================================

        if (pdfFile) {
            const pdf = getFileData(pdfFile);

            newFiles.push({
                publicId: pdf.publicId,
                type: "raw",
            });

            if (ebook.pdf?.publicId) {
                oldFiles.push({
                    publicId: ebook.pdf.publicId,
                    type: "raw",
                });
            }

            updateData.pdf = {
                ...pdf,
                format: "pdf",
                size: pdfFile.bytes || pdfFile.size || 0,
            };
        }

        // ==================================
        // COVER
        // ==================================

        if (coverFile) {
            const cover = getFileData(coverFile);

            newFiles.push({
                publicId: cover.publicId,
                type: "image",
            });

            if (ebook.coverImage?.publicId) {
                oldFiles.push({
                    publicId: ebook.coverImage.publicId,
                    type: "image",
                });
            }

            updateData.coverImage = cover;
        }

        // ==================================
        // AUTHOR IMAGE
        // ==================================

        if (authorFile) {
            const authorImage = getFileData(authorFile);

            newFiles.push({
                publicId: authorImage.publicId,
                type: "image",
            });

            if (ebook.author?.image?.publicId) {
                oldFiles.push({
                    publicId: ebook.author.image.publicId,
                    type: "image",
                });
            }

            updateData.author = {
                ...(updateData.author || ebook.author.toObject()),
                image: authorImage,
            };
        }

        // ==================================
        // SAVE UPDATE
        // ==================================

        Object.assign(ebook, updateData);

        const updatedEbook = await ebook.save();

        // Delete old Cloudinary assets only after successful save
        await Promise.all(
            oldFiles.map((file) =>
                removeCloudinaryFile(
                    file.publicId,
                    file.type
                )
            )
        );

        return res.status(200).json({
            success: true,
            message: "Ebook updated successfully.",
            ebook: updatedEbook,
        });

    } catch (error) {
        await cleanupUploadedFiles(files);

        return handleControllerError(
            res,
            error,
            "Update ebook"
        );
    }
};

// ==========================================
// 7. DELETE EBOOK
// ==========================================

export const deleteEbook = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ebook ID.",
            });
        }

        const ebook = await Ebook.findById(id);

        if (!ebook) {
            return res.status(404).json({
                success: false,
                message: "Ebook not found.",
            });
        }

        await Ebook.findByIdAndDelete(id);

        await Promise.all([
            removeCloudinaryFile(ebook.pdf?.publicId, "raw"),
            removeCloudinaryFile(ebook.coverImage?.publicId, "image"),
            removeCloudinaryFile(ebook.author?.image?.publicId, "image"),
        ]);

        return res.status(200).json({
            success: true,
            message: "Ebook deleted successfully.",
        });

    } catch (error) {
        return handleControllerError(
            res,
            error,
            "Delete ebook"
        );
    }
};

// ==========================================
// 8. UPDATE EBOOK STATUS
// ==========================================

export const updateEbookStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ebook ID.",
            });
        }

        if (!["Draft", "Published"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ebook status.",
            });
        }

        const ebook = await Ebook.findById(id);

        if (!ebook) {
            return res.status(404).json({
                success: false,
                message: "Ebook not found.",
            });
        }

        if (!ebook.publicationDate) {
            return res.status(400).json({
                success: false,
                message:
                    "Add a publication date before publishing this ebook.",
            });
        }

        ebook.status = status;

        await ebook.save();

        return res.status(200).json({
            success: true,
            message: `Ebook ${status.toLowerCase()} successfully.`,
            ebook,
        });

    } catch (error) {
        return handleControllerError(
            res,
            error,
            "Update ebook status"
        );
    }
};

// ==========================================
// 9. FEATURE / UNFEATURE EBOOK
// ==========================================

export const toggleFeaturedEbook = async (req, res) => {
    try {
        const { id } = req.params;
        const { isFeatured } = req.body;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ebook ID.",
            });
        }

        if (typeof isFeatured !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isFeatured must be a boolean.",
            });
        }

        const ebook = await Ebook.findByIdAndUpdate(
            id,
            { $set: { isFeatured } },
            {
                returnDocument: "after",
                runValidators: true,
            }
        );

        if (!ebook) {
            return res.status(404).json({
                success: false,
                message: "Ebook not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: isFeatured
                ? "Ebook featured successfully."
                : "Ebook removed from featured list.",
            ebook,
        });

    } catch (error) {
        return handleControllerError(
            res,
            error,
            "Toggle featured ebook"
        );
    }
};