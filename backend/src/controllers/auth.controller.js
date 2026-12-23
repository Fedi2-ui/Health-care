import bcrypt from "bcrypt";
import User from "../models/user.model.js";
import Psychologist from "../models/psychologist.model.js";
import Mood from "../models/mood.model.js";
import Journal from "../models/journal.model.js";
import Reminder from "../models/reminder.model.js";
import QuestionnaireResult from "../models/questionnaireResult.model.js";
import ExerciseProgress from "../models/exerciseProgress.model.js";
import ChatSession from "../models/chatSession.model.js";
import ArticleView from "../models/articleView.model.js";
import { createHashedToken, generateAuthToken, hashToken, sanitizeUser } from "../services/auth.service.js";

export async function register(req, res, next) {
    try {
        const { nom, prenom, email, password, telephone, role } = req.body;
        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(409).json({ message: "Un utilisateur avec cet email existe deja" });
        }

        const { rawToken, hashedToken } = createHashedToken();
        const assignedRole = role === "psychologist" ? "psychologist" : "user";

        const createdUser = await User.create({
            nom,
            prenom,
            email: normalizedEmail,
            password,
            telephone,
            role: assignedRole,
            emailVerificationToken: hashedToken,
            emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000)
        });

        const token = generateAuthToken(createdUser);

        return res.status(201).json({
            message: "Inscription reussie. Veuillez verifier votre adresse e-mail.",
            token,
            user: sanitizeUser(createdUser),
            ...(process.env.NODE_ENV !== "production" ? { verificationToken: rawToken } : {})
        });
    } catch (error) {
        return next(error);
    }
}

export async function login(req, res, next) {
    try {
        const { email, password } = req.body;
        const foundUser = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");

        if (!foundUser) {
            return res.status(401).json({ message: "Email ou mot de passe incorrect" });
        }

        if (!foundUser.isActive) {
            return res.status(403).json({ message: "Ce compte est desactive" });
        }

        const passwordMatches = await bcrypt.compare(password, foundUser.password);
        if (!passwordMatches) {
            return res.status(401).json({ message: "Email ou mot de passe incorrect" });
        }

        const token = generateAuthToken(foundUser);

        return res.status(200).json({
            message: "Connexion reussie",
            token,
            user: sanitizeUser(foundUser)
        });
    } catch (error) {
        return next(error);
    }
}

export async function verifyEmail(req, res, next) {
    try {
        const token = req.body?.token || req.query?.token;
        if (!token) {
            return res.status(400).json({ message: "Jeton de verification requis" });
        }

        const hashed = hashToken(String(token));
        const user = await User.findOne({
            emailVerificationToken: hashed,
            emailVerificationExpires: { $gt: new Date() }
        }).select("+emailVerificationToken +emailVerificationExpires");

        if (!user) {
            return res.status(400).json({ message: "Jeton invalide ou expire" });
        }

        user.isEmailVerified = true;
        user.emailVerificationToken = null;
        user.emailVerificationExpires = null;
        await user.save();

        return res.status(200).json({
            message: "Adresse e-mail verifiee avec succes",
            user: sanitizeUser(user)
        });
    } catch (error) {
        return next(error);
    }
}

export async function resendVerification(req, res, next) {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "Utilisateur introuvable" });
        }
        if (user.isEmailVerified) {
            return res.status(400).json({ message: "Adresse e-mail deja verifiee" });
        }

        const { rawToken, hashedToken } = createHashedToken();
        user.emailVerificationToken = hashedToken;
        user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
        await user.save();

        return res.status(200).json({
            message: "Un nouveau jeton de verification a ete genere",
            ...(process.env.NODE_ENV !== "production" ? { verificationToken: rawToken } : {})
        });
    } catch (error) {
        return next(error);
    }
}

export async function forgotPassword(req, res, next) {
    try {
        const email = req.body?.email?.toLowerCase().trim();
        if (!email) {
            return res.status(400).json({ message: "Adresse e-mail obligatoire" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(200).json({
                message: "Si un compte existe avec cet e-mail, un lien de reinitialisation a ete envoye"
            });
        }

        const { rawToken, hashedToken } = createHashedToken();
        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
        await user.save();

        return res.status(200).json({
            message: "Si un compte existe avec cet e-mail, un lien de reinitialisation a ete envoye",
            ...(process.env.NODE_ENV !== "production" ? { resetToken: rawToken } : {})
        });
    } catch (error) {
        return next(error);
    }
}

export async function resetPassword(req, res, next) {
    try {
        const { token, newPassword } = req.body;
        const hashed = hashToken(String(token));

        const user = await User.findOne({
            resetPasswordToken: hashed,
            resetPasswordExpires: { $gt: new Date() }
        }).select("+resetPasswordToken +resetPasswordExpires");

        if (!user) {
            return res.status(400).json({ message: "Jeton de reinitialisation invalide ou expire" });
        }

        user.password = newPassword;
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;
        user.tokenVersion += 1;
        await user.save();

        return res.status(200).json({ message: "Mot de passe reinitialise avec succes" });
    } catch (error) {
        return next(error);
    }
}

export async function getMe(req, res, next) {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "Utilisateur introuvable" });
        }
        return res.status(200).json({ user: sanitizeUser(user) });
    } catch (error) {
        return next(error);
    }
}

export async function updateMe(req, res, next) {
    try {
        const allowedFields = ["nom", "prenom", "telephone", "bio", "dateOfBirth", "preferences"];
        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ message: "Aucune donnee valide a mettre a jour" });
        }

        const user = await User.findByIdAndUpdate(req.user.id, updates, {
            new: true,
            runValidators: true
        });

        if (!user) {
            return res.status(404).json({ message: "Utilisateur introuvable" });
        }

        return res.status(200).json({
            message: "Profil mis a jour avec succes",
            user: sanitizeUser(user)
        });
    } catch (error) {
        return next(error);
    }
}

export async function changePassword(req, res, next) {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await User.findById(req.user.id).select("+password");

        if (!user) {
            return res.status(404).json({ message: "Utilisateur introuvable" });
        }

        const matches = await bcrypt.compare(currentPassword, user.password);
        if (!matches) {
            return res.status(401).json({ message: "Mot de passe actuel incorrect" });
        }

        user.password = newPassword;
        user.tokenVersion += 1;
        await user.save();

        const token = generateAuthToken(user);

        return res.status(200).json({
            message: "Mot de passe modifie avec succes",
            token
        });
    } catch (error) {
        return next(error);
    }
}

export async function logout(req, res, next) {
    try {
        await User.findByIdAndUpdate(req.user.id, { $inc: { tokenVersion: 1 } });
        return res.status(200).json({ message: "Deconnexion reussie" });
    } catch (error) {
        return next(error);
    }
}

export async function deleteMe(req, res, next) {
    try {
        const userId = req.user.id;
        await Promise.all([
            Mood.deleteMany({ userId }),
            Journal.deleteMany({ userId }),
            Reminder.deleteMany({ userId }),
            QuestionnaireResult.deleteMany({ userId }),
            ExerciseProgress.deleteMany({ userId }),
            ChatSession.deleteMany({ userId }),
            ArticleView.deleteMany({ userId }),
            Psychologist.deleteOne({ userId }),
            User.findByIdAndDelete(userId)
        ]);

        return res.status(200).json({ message: "Compte et donnees associees supprimes avec succes" });
    } catch (error) {
        return next(error);
    }
}
