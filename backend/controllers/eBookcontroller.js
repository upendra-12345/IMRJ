import mongoose from "mongoose";
import Ebook from "../models/Ebook.js";

import {
    deleteCloudinaryFile,
} from "../middleware/ebookUploadmiddleware.js";

// ==========================================
// HELPER FUNCTIONS
// ==========================================

// Validate MongoDB ID
const isValidId = (id) => {
    return mongoose.Types.ObjectId.isValid(id);
};

// Escape regex search input
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Create validation error
const createError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// ==========================================
// PARSE AUTHOR INFORMATION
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
            // Treat as comma-separated text
        }

        if (typeof parsed === "string") {
            parsed = parsed.split(",");
        }
    }

    if (!Array.isArray(parsed)) {
        throw createError("Keywords must be an array or comma-separated text.");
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
    if (value === true || value === "true") {
        return true;
    }

    if (value === false || value === "false") {
        return false;
    }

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

    const publicId =
        file.filename || file.public_id;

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
        const result = await deleteCloudinaryFile(
            publicId,
            resourceType
        );

        if (
            result &&
            !["ok", "not found"].includes(result.result)
        ) {
            console.error(
                "Cloudinary deletion unsuccessful:",
                publicId,
                result
            );
        }

        return result;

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
// CLEANUP NEWLY UPLOADED FILES
// ==========================================

const cleanupUploadedFiles = async (files) => {
    const resources = [
        {
            file: getUploadedFile(files, "ebook"),
            type: "raw",
        },
        {
            file: getUploadedFile(files, "cover"),
            type: "image",
        },
        {
            file: getUploadedFile(files, "authorImage"),
            type: "image",
        },
    ];

    await Promise.all(
        resources.map(({ file, type }) => {
            if (!file) return Promise.resolve();

            const publicId =
                file.filename || file.public_id;

            return removeCloudinaryFile(publicId, type);
        })
    );
};

// ==========================================
// VALIDATION ERROR HANDLING
// ==========================================

const handleControllerError = (
    res,
    error,
    operation
) => {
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
        message:
            error.statusCode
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
            publicationYear,
            language,
            isbn,
            doi,
            keywords,
            status,
            isFeatured,
        } = req.body;

        const files = req.files || {};

        const pdfFile = getUploadedFile(files, "ebook");

        const coverFile = getUploadedFile(
            files,
            "cover"
        );

        const authorFile = getUploadedFile(
            files,
            "authorImage"
        );

        // PDF validation

        if (!pdfFile) {
            throw createError("Ebook PDF is required.");
        }

        // Author validation

        const author = parseAuthor(req.body.author);

        // Keywords

        const parsedKeywords = parseKeywords(keywords);

        // File information

        const pdf = getFileData(pdfFile);

        const cover = getFileData(coverFile);

        const authorImage = getFileData(authorFile);

        // Create document

        const ebook = await Ebook.create({
            title,
            description,
            category,

            author: {
                ...author,
                image: authorImage || author.image || {},
            },

            publisher,

            publicationYear:
                publicationYear === ""
                    ? undefined
                    : publicationYear,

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
            limit = 12,
        } = req.query;

        const currentPage = Math.max(
            1,
            parseInt(page, 10) || 1
        );

        const pageSize = Math.min(
            50,
            Math.max(1, parseInt(limit, 10) || 12)
        );

        const filter = {
            status: "Published",
        };

        if (category?.trim()) {
            filter.category = category.trim();
        }

        if (search?.trim()) {
            const searchRegex = new RegExp(
                escapeRegex(search.trim()),
                "i"
            );

            filter.$or = [
                { title: searchRegex },
                { description: searchRegex },
                { category: searchRegex },
                { "author.name": searchRegex },
                { keywords: searchRegex },
            ];
        }

        const [ebooks, total] = await Promise.all([
            Ebook.find(filter)
                .select("-pdf.publicId")
                .sort({ createdAt: -1 })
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

                hasNextPage:
                    currentPage * pageSize < total,

                hasPrevPage:
                    currentPage > 1,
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
            const searchRegex = new RegExp(
                escapeRegex(search.trim()),
                "i"
            );

            filter.$or = [
                { title: searchRegex },
                { description: searchRegex },
                { category: searchRegex },
                { "author.name": searchRegex },
                { publisher: searchRegex },
                { isbn: searchRegex },
                { doi: searchRegex },
                { keywords: searchRegex },
            ];
        }

        const [ebooks, total] = await Promise.all([
            Ebook.find(filter)
                .sort({ createdAt: -1 })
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
// 5. GET SINGLE EBOOK BY ID (ADMIN)
// ==========================================

export const getAdminEbookById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ID
        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ebook ID.",
            });
        }

        // Fetch ebook regardless of publication status
        const ebook = await Ebook.findById(id).lean();

        // Check existence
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
            "Get admin ebook by ID"
        );
    }
};

// ==========================================
// 6. UPDATE EBOOK (ADMIN)
// ==========================================

export const updateEbook = async (req, res) => {
    try {
        const { id } = req.params;

        const files = req.files || {};

        if (!isValidId(id)) {
            await cleanupUploadedFiles(files);

            return res.status(400).json({
                success: false,
                message: "Invalid ebook ID.",
            });
        }

        const ebook = await Ebook.findById(id);

        if (!ebook) {
            await cleanupUploadedFiles(files);

            return res.status(404).json({
                success: false,
                message: "Ebook not found.",
            });
        }

        const pdfFile = getUploadedFile(
            files,
            "ebook"
        );

        const coverFile = getUploadedFile(
            files,
            "cover"
        );

        const authorFile = getUploadedFile(
            files,
            "authorImage"
        );

        const updateData = {};

        const unsetData = {};

        const oldFiles = [];

        // ==================================
        // ALLOWED FIELDS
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

        // Publication year

        if (req.body.publicationYear !== undefined) {
            if (req.body.publicationYear === "") {
                unsetData.publicationYear = 1;
            } else {
                updateData.publicationYear =
                    req.body.publicationYear;
            }
        }

        // Status

        if (req.body.status !== undefined) {
            if (
                !["Draft", "Published"].includes(
                    req.body.status
                )
            ) {
                throw createError("Invalid ebook status.");
            }

            updateData.status = req.body.status;
        }

        // Featured

        if (req.body.isFeatured !== undefined) {
            updateData.isFeatured = parseBoolean(
                req.body.isFeatured
            );
        }

        // ==================================
        // UPDATE AUTHOR
        // ==================================

        if (req.body.author !== undefined) {
            const author = parseAuthor(
                req.body.author
            );

            updateData.author = {
                ...ebook.author.toObject(),
                ...author,
                image: ebook.author.image,
            };
        }

        // ==================================
        // UPDATE KEYWORDS
        // ==================================

        if (req.body.keywords !== undefined) {
            updateData.keywords = parseKeywords(
                req.body.keywords
            );
        }

        // ==================================
        // REPLACE PDF
        // ==================================

        if (pdfFile) {
            if (ebook.pdf?.publicId) {
                oldFiles.push({
                    publicId: ebook.pdf.publicId,
                    resourceType: "raw",
                });
            }

            const pdf = getFileData(pdfFile);

            updateData.pdf = {
                ...pdf,
                format: "pdf",
                size:
                    pdfFile.bytes ||
                    pdfFile.size ||
                    0,
            };
        }

        // ==================================
        // REPLACE COVER IMAGE
        // ==================================

        if (coverFile) {
            if (ebook.coverImage?.publicId) {
                oldFiles.push({
                    publicId: ebook.coverImage.publicId,
                    resourceType: "image",
                });
            }

            updateData.coverImage = getFileData(
                coverFile
            );
        }

        // ==================================
        // REPLACE AUTHOR IMAGE
        // ==================================

        if (authorFile) {
            if (ebook.author?.image?.publicId) {
                oldFiles.push({
                    publicId: ebook.author.image.publicId,
                    resourceType: "image",
                });
            }

            if (!updateData.author) {
                updateData.author = ebook.author.toObject();
            }

            updateData.author.image = getFileData(
                authorFile
            );
        }

        // ==================================
        // UPDATE MONGODB
        // ==================================

        const updateQuery = {
            $set: updateData,
        };

        if (Object.keys(unsetData).length > 0) {
            updateQuery.$unset = unsetData;
        }

        const updatedEbook = await Ebook.findByIdAndUpdate(
            id,
            updateQuery,
            {
                returnDocument: "after",
                runValidators: true,
            }
        );

        if (!updatedEbook) {
            await cleanupUploadedFiles(files);

            return res.status(404).json({
                success: false,
                message: "Ebook not found.",
            });
        }

        // ==================================
        // DELETE OLD CLOUDINARY FILES
        // AFTER SUCCESSFUL DB UPDATE
        // ==================================

        await Promise.all(
            oldFiles.map((file) =>
                removeCloudinaryFile(
                    file.publicId,
                    file.resourceType
                )
            )
        );

        return res.status(200).json({
            success: true,
            message: "Ebook updated successfully.",
            ebook: updatedEbook,
        });

    } catch (error) {
        await cleanupUploadedFiles(req.files);

        return handleControllerError(
            res,
            error,
            "Update ebook"
        );
    }
};

// ==========================================
// 6. DELETE EBOOK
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

        // Delete MongoDB document

        await Ebook.findByIdAndDelete(id);

        // Delete Cloudinary assets

        await Promise.all([
            removeCloudinaryFile(
                ebook.pdf?.publicId,
                "raw"
            ),

            removeCloudinaryFile(
                ebook.coverImage?.publicId,
                "image"
            ),

            removeCloudinaryFile(
                ebook.author?.image?.publicId,
                "image"
            ),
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
// 7. UPDATE EBOOK STATUS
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

        if (
            !["Draft", "Published"].includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid ebook status.",
            });
        }

        const ebook = await Ebook.findByIdAndUpdate(
            id,
            {
                $set: { status },
            },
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

            message:
                `Ebook ${status.toLowerCase()} successfully.`,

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
// 8. FEATURE / UNFEATURE EBOOK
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
            {
                $set: { isFeatured },
            },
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
