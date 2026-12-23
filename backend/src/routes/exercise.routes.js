import express from "express";
import {
    completeExercise,
    getExerciseById,
    getExercises,
    getMyExerciseProgress
} from "../controllers/exercise.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", getExercises);
router.get("/progress/me", authMiddleware, getMyExerciseProgress);
router.get("/:id", getExerciseById);
router.post("/:id/complete", authMiddleware, completeExercise);

export default router;
