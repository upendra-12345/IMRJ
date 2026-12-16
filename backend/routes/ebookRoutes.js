import express from "express";

import {
    createEbook,
    getPublishedEbooks,
    getAllEbooks,
    getEbookById,
    getAdminEbookById,
    updateEbook,
    deleteEbook,
    updateEbookStatus,
    toggleFeaturedEbook
} from "../controllers/eBookcontroller.js";

import { uploadEbookFiles } from "../middleware/ebookUploadmiddleware.js";
import protectAdmin from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getPublishedEbooks);
router.get("/:id", getEbookById);

// Admin routes
router.get("/admin/all", protectAdmin, getAllEbooks);
router.get("/admin/:id", protectAdmin, getAdminEbookById);

router.post("/", protectAdmin, uploadEbookFiles, createEbook);
router.put("/:id", protectAdmin, uploadEbookFiles, updateEbook);
router.delete("/:id", protectAdmin, deleteEbook);
router.patch("/:id/status", protectAdmin, updateEbookStatus);
router.patch("/:id/featured", protectAdmin, toggleFeaturedEbook);

export default router;
