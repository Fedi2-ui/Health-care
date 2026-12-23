import Exercise from "../models/exercise.model.js";
import ExerciseProgress from "../models/exerciseProgress.model.js";

export async function getExercises(req, res, next) {
    try {
        const filter = { isActive: true };
        if (req.query.category) filter.category = req.query.category;
        if (req.query.difficulty) filter.difficulty = req.query.difficulty;

        const exercises = await Exercise.find(filter).sort({ createdAt: -1 });
        return res.status(200).json({ exercises });
    } catch (error) {
        return next(error);
    }
}

export async function getExerciseById(req, res, next) {
    try {
        const exercise = await Exercise.findOne({ _id: req.params.id, isActive: true });
        if (!exercise) {
            return res.status(404).json({ message: "Exercice introuvable" });
        }
        return res.status(200).json({ exercise });
    } catch (error) {
        return next(error);
    }
}

export async function completeExercise(req, res, next) {
    try {
        const exercise = await Exercise.findOne({ _id: req.params.id, isActive: true });
        if (!exercise) {
            return res.status(404).json({ message: "Exercice introuvable" });
        }

        const { durationCompletedMinutes, moodBefore, moodAfter, notes } = req.body;
        const progress = await ExerciseProgress.create({
            userId: req.user.id,
            exerciseId: exercise._id,
            durationCompletedMinutes: durationCompletedMinutes || exercise.durationMinutes,
            moodBefore,
            moodAfter,
            notes
        });

        return res.status(201).json({
            message: "Exercice enregistre comme termine",
            progress
        });
    } catch (error) {
        return next(error);
    }
}

export async function getMyExerciseProgress(req, res, next) {
    try {
        const history = await ExerciseProgress.find({ userId: req.user.id })
            .populate("exerciseId", "title slug category durationMinutes")
            .sort({ completedAt: -1 });

        const totalMinutes = history.reduce(
            (sum, item) => sum + (item.durationCompletedMinutes || 0),
            0
        );

        return res.status(200).json({
            totalCompleted: history.length,
            totalMinutes,
            history
        });
    } catch (error) {
        return next(error);
    }
}
