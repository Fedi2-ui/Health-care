import express from "express";
import {
    createComment,
    createPost,
    createReport,
    deleteMyPost,
    getCommunityRules,
    getPostById,
    getPosts,
    toggleLikePost
} from "../controllers/community.controller.js";
import authMiddleware, { optionalAuthMiddleware } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
    validateCreateComment,
    validateCreatePost,
    validateCreateReport
} from "../validators/community.validator.js";

const router = express.Router();

router.get("/rules", getCommunityRules);
router.get("/posts", optionalAuthMiddleware, getPosts);
router.get("/posts/:id", optionalAuthMiddleware, getPostById);

router.post("/posts", authMiddleware, validate(validateCreatePost), createPost);
router.delete("/posts/:id", authMiddleware, deleteMyPost);
router.post("/posts/:id/like", authMiddleware, toggleLikePost);
router.post("/posts/:id/comments", authMiddleware, validate(validateCreateComment), createComment);
router.post("/reports", authMiddleware, validate(validateCreateReport), createReport);

export default router;
