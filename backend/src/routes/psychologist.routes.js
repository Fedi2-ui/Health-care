import express from "express";
import {
    createPsychologistProfile,
    deletePsychologistDocument,
    getApprovedPsychologists,
    getMyPsychologistProfile,
    getPsychologistAvailability,
    getPsychologistById,
    getPsychologistDocumentFile,
    updateAvailabilities,
    updateMyPsychologistProfile,
    uploadPsychologistDocument
} from "../controllers/psychologist.controller.js";
import authMiddleware, { requirePsychologist } from "../middlewares/auth.middleware.js";
import { uploadProfileDocuments, uploadSingleDocument } from "../middlewares/upload.middleware.js";

const router = express.Router();

// Public directory of approved psychologists
router.get("/", getApprovedPsychologists);

// Psychologist own profile, documents & availability management
router.get("/profile/me", authMiddleware, requirePsychologist, getMyPsychologistProfile);
router.post("/profile", authMiddleware, requirePsychologist, uploadProfileDocuments, createPsychologistProfile);
router.put("/profile", authMiddleware, requirePsychologist, updateMyPsychologistProfile);
router.post("/profile/documents", authMiddleware, requirePsychologist, uploadSingleDocument, uploadPsychologistDocument);
router.delete("/profile/documents/:docId", authMiddleware, requirePsychologist, deletePsychologistDocument);
router.put("/availability", authMiddleware, requirePsychologist, updateAvailabilities);

// Protected document download (only admin or owning psychologist)
router.get("/:id/documents/:docId", authMiddleware, getPsychologistDocumentFile);

// Public profile & availability lookup
router.get("/:id", getPsychologistById);
router.get("/:id/availability", getPsychologistAvailability);

export default router;
