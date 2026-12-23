import express from "express";
import {
    cancelAppointment,
    completeAppointment,
    getMyAppointments,
    getPsychologistAppointments,
    requestAppointment,
    respondToAppointment,
    updateMyAppointment
} from "../controllers/appointment.controller.js";
import authMiddleware, {
    requireApprovedPsychologist,
    requirePsychologist
} from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { validateCreateAppointment } from "../validators/appointment.validator.js";

const router = express.Router();

router.use(authMiddleware);

// User appointment routes
router.post("/", validate(validateCreateAppointment), requestAppointment);
router.get("/me", getMyAppointments);
router.put("/:id", updateMyAppointment);
router.patch("/:id/cancel", cancelAppointment);

// Approved psychologist appointment routes
router.get("/psychologist", requirePsychologist, requireApprovedPsychologist, getPsychologistAppointments);
router.patch("/:id/respond", requirePsychologist, requireApprovedPsychologist, respondToAppointment);
router.patch("/:id/complete", requirePsychologist, requireApprovedPsychologist, completeAppointment);

export default router;
