import express from "express";
import {
    changePassword,
    deleteMe,
    forgotPassword,
    getMe,
    login,
    logout,
    register,
    resendVerification,
    resetPassword,
    updateMe,
    verifyEmail
} from "../controllers/auth.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
    validateChangePassword,
    validateLogin,
    validateRegister,
    validateResetPassword
} from "../validators/auth.validator.js";

const router = express.Router();

router.post("/register", validate(validateRegister), register);
router.post("/login", validate(validateLogin), login);
router.post("/verify-email", verifyEmail);
router.post("/resend-verification", authMiddleware, resendVerification);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", validate(validateResetPassword), resetPassword);
router.get("/me", authMiddleware, getMe);
router.put("/me", authMiddleware, updateMe);
router.put("/change-password", authMiddleware, validate(validateChangePassword), changePassword);
router.post("/logout", authMiddleware, logout);
router.delete("/me", authMiddleware, deleteMe);

export default router;
