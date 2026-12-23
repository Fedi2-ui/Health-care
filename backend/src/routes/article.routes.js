import express from "express";
import { getArticleById, getArticles } from "../controllers/article.controller.js";
import { optionalAuthMiddleware } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", getArticles);
router.get("/:id", optionalAuthMiddleware, getArticleById);

export default router;
