import Appointment from "../models/appointment.model.js";
import Article from "../models/article.model.js";
import CommunityComment from "../models/communityComment.model.js";
import CommunityPost from "../models/communityPost.model.js";
import CommunityReport from "../models/communityReport.model.js";
import Exercise from "../models/exercise.model.js";
import ExerciseProgress from "../models/exerciseProgress.model.js";
import Mood from "../models/mood.model.js";
import Psychologist from "../models/psychologist.model.js";
import Questionnaire from "../models/questionnaire.model.js";
import QuestionnaireResult from "../models/questionnaireResult.model.js";
import User from "../models/user.model.js";
import { sanitizeUser } from "../services/auth.service.js";

// --- Account management ---
export async function getAllUsers(req, res, next) {
    try {
        const filter = {};
        if (req.query.role) filter.role = req.query.role;
        const users = await User.find(filter).sort({ createdAt: -1 });
        return res.status(200).json({ users: users.map(sanitizeUser) });
    } catch (error) {
        return next(error);
    }
}

export async function getUserById(req, res, next) {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: "Utilisateur introuvable" });
        }
        return res.status(200).json({ user: sanitizeUser(user) });
    } catch (error) {
        return next(error);
    }
}

export async function updateUserByAdmin(req, res, next) {
    try {
        const allowed = ["nom", "prenom", "telephone", "role", "isActive", "isEmailVerified"];
        const updates = {};
        for (const field of allowed) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        const user = await User.findByIdAndUpdate(req.params.id, updates, {
            new: true,
            runValidators: true
        });
        if (!user) {
            return res.status(404).json({ message: "Utilisateur introuvable" });
        }

        return res.status(200).json({
            message: "Compte mis a jour",
            user: sanitizeUser(user)
        });
    } catch (error) {
        return next(error);
    }
}

export async function deleteUserByAdmin(req, res, next) {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) {
            return res.status(404).json({ message: "Utilisateur introuvable" });
        }
        return res.status(200).json({ message: "Utilisateur supprime", id: user.id });
    } catch (error) {
        return next(error);
    }
}

// --- Psychologist verification ---
export async function getPendingPsychologists(req, res, next) {
    try {
        const psychologists = await Psychologist.find({ status: "pending" }).populate(
            "userId",
            "nom prenom email telephone"
        );
        return res.status(200).json({ psychologists });
    } catch (error) {
        return next(error);
    }
}

export async function getIncompletePsychologistAccounts(req, res, next) {
    try {
        const submittedUserIds = await Psychologist.distinct("userId");
        const accounts = await User.find({
            role: "psychologist",
            _id: { $nin: submittedUserIds }
        }).sort({ createdAt: -1 });

        return res.status(200).json({ users: accounts.map(sanitizeUser) });
    } catch (error) {
        return next(error);
    }
}

export async function approvePsychologist(req, res, next) {
    try {
        const psychologist = await Psychologist.findOneAndUpdate(
            { _id: req.params.id, status: "pending" },
            {
                status: "approved",
                verifiedAt: new Date(),
                rejectionReason: null
            },
            { new: true, runValidators: true }
        );

        if (!psychologist) {
            return res.status(404).json({ message: "Dossier en attente introuvable" });
        }

        return res.status(200).json({
            message: "Psychologue approuve avec succes",
            psychologist
        });
    } catch (error) {
        return next(error);
    }
}

export async function rejectPsychologist(req, res, next) {
    try {
        const { rejectionReason } = req.body;
        if (!rejectionReason?.trim()) {
            return res.status(400).json({ message: "Le motif du refus est obligatoire" });
        }

        const psychologist = await Psychologist.findOneAndUpdate(
            { _id: req.params.id, status: "pending" },
            {
                status: "rejected",
                rejectionReason: rejectionReason.trim(),
                verifiedAt: null
            },
            { new: true, runValidators: true }
        );

        if (!psychologist) {
            return res.status(404).json({ message: "Dossier en attente introuvable" });
        }

        return res.status(200).json({
            message: "Psychologue refuse",
            psychologist
        });
    } catch (error) {
        return next(error);
    }
}

// --- Articles management ---
export async function createArticle(req, res, next) {
    try {
        const article = await Article.create(req.body);
        return res.status(201).json({ message: "Article cree", article });
    } catch (error) {
        return next(error);
    }
}

export async function updateArticle(req, res, next) {
    try {
        const article = await Article.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if (!article) return res.status(404).json({ message: "Article introuvable" });
        return res.status(200).json({ message: "Article mis a jour", article });
    } catch (error) {
        return next(error);
    }
}

export async function deleteArticle(req, res, next) {
    try {
        const article = await Article.findByIdAndDelete(req.params.id);
        if (!article) return res.status(404).json({ message: "Article introuvable" });
        return res.status(200).json({ message: "Article supprime" });
    } catch (error) {
        return next(error);
    }
}

// --- Questionnaires management ---
export async function createQuestionnaire(req, res, next) {
    try {
        const questionnaire = await Questionnaire.create(req.body);
        return res.status(201).json({ message: "Questionnaire cree", questionnaire });
    } catch (error) {
        return next(error);
    }
}

export async function updateQuestionnaire(req, res, next) {
    try {
        const questionnaire = await Questionnaire.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if (!questionnaire) return res.status(404).json({ message: "Questionnaire introuvable" });
        return res.status(200).json({ message: "Questionnaire mis a jour", questionnaire });
    } catch (error) {
        return next(error);
    }
}

export async function deleteQuestionnaire(req, res, next) {
    try {
        const questionnaire = await Questionnaire.findByIdAndDelete(req.params.id);
        if (!questionnaire) return res.status(404).json({ message: "Questionnaire introuvable" });
        return res.status(200).json({ message: "Questionnaire supprime" });
    } catch (error) {
        return next(error);
    }
}

// --- Exercises management ---
export async function createExercise(req, res, next) {
    try {
        const exercise = await Exercise.create(req.body);
        return res.status(201).json({ message: "Exercice cree", exercise });
    } catch (error) {
        return next(error);
    }
}

export async function updateExercise(req, res, next) {
    try {
        const exercise = await Exercise.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if (!exercise) return res.status(404).json({ message: "Exercice introuvable" });
        return res.status(200).json({ message: "Exercice mis a jour", exercise });
    } catch (error) {
        return next(error);
    }
}

export async function deleteExercise(req, res, next) {
    try {
        const exercise = await Exercise.findByIdAndDelete(req.params.id);
        if (!exercise) return res.status(404).json({ message: "Exercice introuvable" });
        return res.status(200).json({ message: "Exercice supprime" });
    } catch (error) {
        return next(error);
    }
}

// --- Community moderation & reports ---
export async function getReports(req, res, next) {
    try {
        const filter = {};
        if (req.query.status) filter.status = req.query.status;
        const reports = await CommunityReport.find(filter)
            .populate("reporterId", "nom prenom")
            .sort({ createdAt: -1 });
        return res.status(200).json({ reports });
    } catch (error) {
        return next(error);
    }
}

export async function resolveReport(req, res, next) {
    try {
        const { status, resolutionNote, targetAction } = req.body;
        if (!["reviewed", "resolved", "dismissed"].includes(status)) {
            return res.status(400).json({ message: "Statut de resolution invalide" });
        }

        const report = await CommunityReport.findByIdAndUpdate(
            req.params.id,
            {
                status,
                resolutionNote: resolutionNote || "",
                reviewedBy: req.user.id,
                reviewedAt: new Date()
            },
            { new: true }
        );

        if (!report) {
            return res.status(404).json({ message: "Signalement introuvable" });
        }

        if (targetAction && ["hidden", "removed"].includes(targetAction)) {
            const Model = report.targetType === "post" ? CommunityPost : CommunityComment;
            await Model.findByIdAndUpdate(report.targetId, { status: targetAction });
        }

        return res.status(200).json({ message: "Signalement traite", report });
    } catch (error) {
        return next(error);
    }
}

export async function moderatePost(req, res, next) {
    try {
        const { status, moderationNote } = req.body;
        if (!["active", "hidden", "removed"].includes(status)) {
            return res.status(400).json({ message: "Statut de moderation invalide" });
        }

        const post = await CommunityPost.findByIdAndUpdate(
            req.params.id,
            { status, moderationNote: moderationNote || null },
            { new: true }
        );
        if (!post) return res.status(404).json({ message: "Publication introuvable" });

        return res.status(200).json({ message: "Publication moderee", post });
    } catch (error) {
        return next(error);
    }
}

export async function moderateComment(req, res, next) {
    try {
        const { status } = req.body;
        if (!["active", "hidden", "removed"].includes(status)) {
            return res.status(400).json({ message: "Statut de moderation invalide" });
        }

        const comment = await CommunityComment.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        if (!comment) return res.status(404).json({ message: "Commentaire introuvable" });

        return res.status(200).json({ message: "Commentaire modere", comment });
    } catch (error) {
        return next(error);
    }
}

// --- Non-identifying global statistics ---
export async function getGlobalStats(req, res, next) {
    try {
        const [
            totalUsers,
            usersByRole,
            psychologistsByStatus,
            moodDistribution,
            appointmentsByStatus,
            totalQuestionnaireSubmissions,
            totalExerciseCompletions,
            totalArticles,
            activePosts,
            pendingReports
        ] = await Promise.all([
            User.countDocuments(),
            User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
            Psychologist.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
            Mood.aggregate([{ $group: { _id: "$mood", count: { $sum: 1 } } }]),
            Appointment.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
            QuestionnaireResult.countDocuments(),
            ExerciseProgress.countDocuments(),
            Article.countDocuments({ isPublished: true }),
            CommunityPost.countDocuments({ status: "active" }),
            CommunityReport.countDocuments({ status: "pending" })
        ]);

        return res.status(200).json({
            users: {
                total: totalUsers,
                byRole: Object.fromEntries(usersByRole.map((r) => [r._id, r.count]))
            },
            psychologists: Object.fromEntries(psychologistsByStatus.map((p) => [p._id, p.count])),
            anonymizedMoodTrends: Object.fromEntries(moodDistribution.map((m) => [m._id, m.count])),
            appointments: Object.fromEntries(appointmentsByStatus.map((a) => [a._id, a.count])),
            engagement: {
                questionnaireSubmissions: totalQuestionnaireSubmissions,
                exerciseCompletions: totalExerciseCompletions,
                publishedArticles: totalArticles,
                activeCommunityPosts: activePosts,
                pendingReports
            }
        });
    } catch (error) {
        return next(error);
    }
}
