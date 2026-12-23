import express from "express";
import {
    approvePsychologist,
    createArticle,
    createExercise,
    createQuestionnaire,
    deleteArticle,
    deleteExercise,
    deleteQuestionnaire,
    deleteUserByAdmin,
    getAllUsers,
    getGlobalStats,
    getIncompletePsychologistAccounts,
    getPendingPsychologists,
    getReports,
    getUserById,
    moderateComment,
    moderatePost,
    rejectPsychologist,
    resolveReport,
    updateArticle,
    updateExercise,
    updateQuestionnaire,
    updateUserByAdmin
} from "../controllers/admin.controller.js";
import authMiddleware, { requireAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(authMiddleware, requireAdmin);

// Users
router.get("/users", getAllUsers);
router.get("/users/:id", getUserById);
router.patch("/users/:id", updateUserByAdmin);
router.delete("/users/:id", deleteUserByAdmin);

// Psychologists verification
router.get("/psychologists/pending", getPendingPsychologists);
router.get("/psychologists/incomplete", getIncompletePsychologistAccounts);
router.patch("/psychologists/:id/approve", approvePsychologist);
router.patch("/psychologists/:id/reject", rejectPsychologist);

// Articles
router.post("/articles", createArticle);
router.put("/articles/:id", updateArticle);
router.delete("/articles/:id", deleteArticle);

// Questionnaires
router.post("/questionnaires", createQuestionnaire);
router.put("/questionnaires/:id", updateQuestionnaire);
router.delete("/questionnaires/:id", deleteQuestionnaire);

// Exercises
router.post("/exercises", createExercise);
router.put("/exercises/:id", updateExercise);
router.delete("/exercises/:id", deleteExercise);

// Community moderation & reports
router.get("/reports", getReports);
router.patch("/reports/:id", resolveReport);
router.patch("/posts/:id/moderate", moderatePost);
router.patch("/comments/:id/moderate", moderateComment);

// Non-identifying global stats
router.get("/stats", getGlobalStats);

export default router;
