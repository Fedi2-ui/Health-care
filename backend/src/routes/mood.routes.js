import express from "express";
import {
    createMood,
    deleteMood,
    getMoods,
    getMoodStats,
    updateMood
} from "../controllers/mood.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { validateCreateMood, validateUpdateMood } from "../validators/mood.validator.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", getMoods);
router.get("/stats", getMoodStats);
router.post("/", validate(validateCreateMood), createMood);
router.put("/:id", validate(validateUpdateMood), updateMood);
router.delete("/:id", deleteMood);

export default router;
