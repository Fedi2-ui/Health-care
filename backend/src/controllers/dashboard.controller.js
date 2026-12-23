import Appointment from "../models/appointment.model.js";
import ArticleView from "../models/articleView.model.js";
import Exercise from "../models/exercise.model.js";
import Mood from "../models/mood.model.js";
import QuestionnaireResult from "../models/questionnaireResult.model.js";
import Reminder from "../models/reminder.model.js";

const MOOD_EXERCISE_MAP = {
    stressed: "respiration_guidee",
    anxious: "respiration_guidee",
    tired: "sommeil",
    sad: "meditation",
    angry: "relaxation_musculaire"
};

export async function getDashboard(req, res, next) {
    try {
        const userId = req.user.id;
        const days = Math.min(Math.max(Number(req.query.days) || 7, 1), 90);

        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const periodStart = new Date(now);
        periodStart.setDate(periodStart.getDate() - days);

        const [
            todayMoods,
            moodHistory,
            recentQuestionnaires,
            upcomingAppointments,
            recentArticleViews,
            reminders
        ] = await Promise.all([
            Mood.find({ userId, date: { $gte: startOfToday } }).sort({ date: -1 }),
            Mood.find({ userId, date: { $gte: periodStart } }).sort({ date: 1 }),
            QuestionnaireResult.find({ userId })
                .populate("questionnaireId", "title category slug")
                .sort({ completedAt: -1 })
                .limit(5),
            Appointment.find({
                userId,
                scheduledAt: { $gte: now },
                status: { $in: ["pending", "confirmed"] }
            })
                .populate({
                    path: "psychologistId",
                    select: "specialite consultationModes",
                    populate: { path: "userId", select: "nom prenom" }
                })
                .sort({ scheduledAt: 1 })
                .limit(5),
            ArticleView.find({ userId })
                .populate("articleId", "title slug category summary readTimeMinutes")
                .sort({ viewedAt: -1 })
                .limit(5),
            Reminder.find({ userId, isActive: true }).sort({ time: 1 })
        ]);

        const latestMood = todayMoods[0] || moodHistory[moodHistory.length - 1];
        const recommendedCategory = latestMood ? MOOD_EXERCISE_MAP[latestMood.mood] : null;

        const recommendedExercises = await Exercise.find({
            isActive: true,
            ...(recommendedCategory ? { category: recommendedCategory } : {})
        }).limit(3);

        return res.status(200).json({
            todayMood: todayMoods[0] || null,
            todayMoods,
            moodEvolution: moodHistory,
            recentQuestionnaires,
            upcomingAppointments,
            recommendedExercises,
            recentlyViewedArticles: recentArticleViews
                .filter((v) => v.articleId)
                .map((v) => ({
                    article: v.articleId,
                    viewedAt: v.viewedAt
                })),
            reminders
        });
    } catch (error) {
        return next(error);
    }
}

export async function getReminders(req, res, next) {
    try {
        const reminders = await Reminder.find({ userId: req.user.id }).sort({ time: 1 });
        return res.status(200).json({ reminders });
    } catch (error) {
        return next(error);
    }
}

export async function createReminder(req, res, next) {
    try {
        const { title, message, type, time, daysOfWeek, isActive } = req.body;
        if (!title?.trim() || !time?.trim()) {
            return res.status(400).json({ message: "Le titre et l'heure du rappel sont obligatoires" });
        }

        const reminder = await Reminder.create({
            userId: req.user.id,
            title,
            message,
            type,
            time,
            daysOfWeek,
            isActive
        });

        return res.status(201).json({ message: "Rappel cree avec succes", reminder });
    } catch (error) {
        return next(error);
    }
}

export async function updateReminder(req, res, next) {
    try {
        const updates = {};
        for (const field of ["title", "message", "type", "time", "daysOfWeek", "isActive"]) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        const reminder = await Reminder.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            updates,
            { new: true, runValidators: true }
        );

        if (!reminder) {
            return res.status(404).json({ message: "Rappel introuvable" });
        }

        return res.status(200).json({ message: "Rappel mis a jour", reminder });
    } catch (error) {
        return next(error);
    }
}

export async function deleteReminder(req, res, next) {
    try {
        const reminder = await Reminder.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!reminder) {
            return res.status(404).json({ message: "Rappel introuvable" });
        }

        return res.status(200).json({ message: "Rappel supprime" });
    } catch (error) {
        return next(error);
    }
}
