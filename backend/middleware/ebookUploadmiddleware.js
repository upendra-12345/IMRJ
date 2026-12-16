import multer from "multer";
import path from "path";
import crypto from "crypto";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { v2 as cloudinary } from "cloudinary";
import { Readable } from "stream";

dotenv.config({
    path: fileURLToPath(new URL("../.env", import.meta.url)),
});

// ==========================================
// CLOUDINARY ENVIRONMENT VALIDATION
// ==========================================

const requiredEnv = [
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
];

const missingEnv = requiredEnv.filter(
    (key) => !process.env[key]
);

if (missingEnv.length > 0) {
    throw new Error(
        `Missing Cloudinary environment variables: ${missingEnv.join(", ")}`
    );
}

// ==========================================
// CLOUDINARY CONFIGURATION
// ==========================================

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ==========================================
// UPLOAD CONFIGURATION
// ==========================================

const uploadConfig = {
    ebook: {
        folder: "imrj/ebooks",
        resource_type: "raw",
        maxSize: 30 * 1024 * 1024,
        extensions: [".pdf"],
        mimeTypes: ["application/pdf"],
    },

    cover: {
        folder: "imrj/ebook-covers",
        resource_type: "image",
        maxSize: 5 * 1024 * 1024,
        extensions: [".jpg", ".jpeg", ".png", ".webp"],
        mimeTypes: [
            "image/jpeg",
            "image/png",
            "image/webp",
        ],
    },

    authorImage: {
        folder: "imrj/authors",
        resource_type: "image",
        maxSize: 3 * 1024 * 1024,
        extensions: [".jpg", ".jpeg", ".png", ".webp"],
        mimeTypes: [
            "image/jpeg",
            "image/png",
            "image/webp",
        ],
    },
};

// ==========================================
// FILE SIGNATURE VALIDATION
// ==========================================

const validateFileSignature = (file, extension) => {
    const buffer = file.buffer;

    if (!buffer || buffer.length < 12) {
        return false;
    }

    // PDF
    if (extension === ".pdf") {
        return buffer
            .subarray(0, 5)
            .toString("ascii") === "%PDF-";
    }

    // JPEG
    if (
        extension === ".jpg" ||
        extension === ".jpeg"
    ) {
        return (
            buffer[0] === 0xff &&
            buffer[1] === 0xd8 &&
            buffer[2] === 0xff
        );
    }

    // PNG
    if (extension === ".png") {
        return buffer
            .subarray(0, 8)
            .equals(
                Buffer.from("89504e470d0a1a0a", "hex")
            );
    }

    // WEBP
    if (extension === ".webp") {
        return (
            buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
            buffer.subarray(8, 12).toString("ascii") === "WEBP"
        );
    }

    return false;
};

// ==========================================
// CLOUDINARY UPLOAD STREAM
// ==========================================

const uploadToCloudinary = (file, config, extension) => {
    return new Promise((resolve, reject) => {
        const publicId = crypto.randomUUID();

        const options = {
            folder: config.folder,
            resource_type: config.resource_type,
            public_id:
                config.resource_type === "raw"
                    ? `${publicId}${extension}`
                    : publicId,
        };

        const uploadStream = cloudinary.uploader.upload_stream(
            options,
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                if (!result) {
                    return reject(
                        new Error("Cloudinary upload returned no result.")
                    );
                }

                resolve(result);
            }
        );

        Readable.from([file.buffer]).pipe(uploadStream);
    });
};

// ==========================================
// MULTER MEMORY STORAGE
// ==========================================

const upload = multer({
    storage: multer.memoryStorage(),

    fileFilter: (req, file, cb) => {
        const config = uploadConfig[file.fieldname];

        if (!config) {
            return cb(
                new Error(
                    `Unsupported upload field: ${file.fieldname}`
                )
            );
        }

        const extension = path
            .extname(file.originalname)
            .toLowerCase();

        const validExtension =
            config.extensions.includes(extension);

        const validMimeType =
            config.mimeTypes.includes(file.mimetype);

        if (!validExtension || !validMimeType) {
            return cb(
                new Error(
                    `Invalid ${file.fieldname} file format.`
                )
            );
        }

        cb(null, true);
    },

    limits: {
        fileSize: 30 * 1024 * 1024,
        files: 3,
        fields: 30,
        parts: 33,
    },
});

// ==========================================
// COMBINED EBOOK UPLOAD MIDDLEWARE
// ==========================================

export const uploadEbookFiles = (req, res, next) => {
    upload.fields([
        { name: "ebook", maxCount: 1 },
        { name: "cover", maxCount: 1 },
        { name: "authorImage", maxCount: 1 },
    ])(req, res, async (error) => {

        if (error) {
            return next(error);
        }

        const files = req.files || {};

        const uploadedResources = [];

        try {

            // ==================================
            // VALIDATE ALL FILES BEFORE UPLOAD
            // ==================================

            for (const [fieldName, fileList] of Object.entries(files)) {
                const file = fileList[0];
                const config = uploadConfig[fieldName];

                if (file.size > config.maxSize) {
                    throw new Error(
                        `${fieldName} exceeds the maximum allowed size.`
                    );
                }

                const extension = path
                    .extname(file.originalname)
                    .toLowerCase();

                if (
                    !validateFileSignature(file, extension)
                ) {
                    throw new Error(
                        `Invalid ${fieldName} file signature.`
                    );
                }
            }

            // ==================================
            // PARALLEL UPLOAD TO CLOUDINARY
            // ==================================

            const uploadTasks = Object.entries(files).map(
                async ([fieldName, fileList]) => {
                    const file = fileList[0];
                    const config = uploadConfig[fieldName];

                    const extension = path
                        .extname(file.originalname)
                        .toLowerCase();

                    const result = await uploadToCloudinary(
                        file,
                        config,
                        extension
                    );

                    return {
                        fieldName,
                        file,
                        result,
                    };
                }
            );

            // Execute all uploads simultaneously
            const results = await Promise.allSettled(uploadTasks);

            // Check upload failures
            const failedUploads = results.filter(
                (result) => result.status === "rejected"
            );

            // Collect successfully uploaded resources
            for (const result of results) {
                if (result.status !== "fulfilled") continue;

                const { fieldName, file, result: cloudResult } =
                    result.value;

                uploadedResources.push({
                    publicId: cloudResult.public_id,
                    resourceType: cloudResult.resource_type,
                });

                files[fieldName] = [
                    {
                        ...file,
                        path: cloudResult.secure_url,
                        secure_url: cloudResult.secure_url,
                        filename: cloudResult.public_id,
                        public_id: cloudResult.public_id,
                        bytes: cloudResult.bytes,
                        size: cloudResult.bytes,
                        format: cloudResult.format,
                        resource_type: cloudResult.resource_type,
                    },
                ];
            }

            // If any upload fails, clean up successful uploads
            if (failedUploads.length > 0) {
                throw failedUploads[0].reason;
            }

            next();

        } catch (uploadError) {

            // ==================================
            // CLEANUP PARTIALLY UPLOADED FILES
            // ==================================

            await Promise.allSettled(
                uploadedResources.map((resource) =>
                    cloudinary.uploader.destroy(
                        resource.publicId,
                        {
                            resource_type: resource.resourceType,
                            invalidate: true,
                        }
                    )
                )
            );

            req.files = {};

            next(uploadError);
        }
    });
};

// ==========================================
// CLOUDINARY FILE DELETION
// ==========================================

export const deleteCloudinaryFile = async (
    publicId,
    resourceType = "image"
) => {
    if (!publicId) {
        return null;
    }

    try {
        const result = await cloudinary.uploader.destroy(
            publicId,
            {
                resource_type: resourceType,
                invalidate: true,
            }
        );

        return result;

    } catch (error) {
        console.error(
            "Cloudinary deletion error:",
            error.message
        );

        throw error;
    }
};

// ==========================================
// CLOUDINARY EXPORT
// ==========================================

export { cloudinary };
