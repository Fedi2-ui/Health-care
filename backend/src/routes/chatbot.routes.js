import express from "express";
import {
    deleteSession,
    getSessionById,
    getSessions,
    sendMessage
} from "../controllers/chatbot.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/message", sendMessage);
router.get("/sessions", getSessions);
router.get("/sessions/:id", getSessionById);
router.delete("/sessions/:id", deleteSession);

export default router;
