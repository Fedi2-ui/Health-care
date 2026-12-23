import express from "express";
import {
    getMyQuestionnaireResults,
    getQuestionnaireById,
    getQuestionnaires,
    submitQuestionnaire
} from "../controllers/questionnaire.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", getQuestionnaires);
router.get("/results/me", authMiddleware, getMyQuestionnaireResults);
router.get("/:id", getQuestionnaireById);
router.post("/:id/submit", authMiddleware, submitQuestionnaire);

export default router;
