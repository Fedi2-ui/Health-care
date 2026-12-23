import Mood from "../models/mood.model.js";

export async function getMoods(req, res, next) {
    try {
        const { startDate, endDate, mood } = req.query;
        const filter = { userId: req.user.id };

        if (mood) filter.mood = mood;
        if (startDate || endDate) {
            filter.date = {};
            if (startDate) filter.date.$gte = new Date(startDate);
            if (endDate) filter.date.$lte = new Date(endDate);
        }

        const moods = await Mood.find(filter).sort({ date: -1 });
        return res.status(200).json({ moods });
    } catch (error) {
        return next(error);
    }
}

export async function createMood(req, res, next) {
    try {
        const { mood, intensity, note, factors, date } = req.body;
        const newMood = await Mood.create({
            userId: req.user.id,
            mood,
            intensity,
            note,
            factors,
            date: date ? new Date(date) : new Date()
        });

        return res.status(201).json({
            message: "Humeur ajoutee avec succes",
            mood: newMood
        });
    } catch (error) {
        return next(error);
    }
}

export async function updateMood(req, res, next) {
    try {
        const updates = {};
        for (const field of ["mood", "intensity", "note", "factors", "date"]) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        const updatedMood = await Mood.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            updates,
            { new: true, runValidators: true }
        );

        if (!updatedMood) {
            return res.status(404).json({ message: "Humeur introuvable" });
        }

        return res.status(200).json({
            message: "Humeur modifiee avec succes",
            mood: updatedMood
        });
    } catch (error) {
        return next(error);
    }
}

export async function deleteMood(req, res, next) {
    try {
        const deleted = await Mood.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!deleted) {
            return res.status(404).json({ message: "Humeur introuvable" });
        }

        return res.status(200).json({ message: "Humeur supprimee avec succes" });
    } catch (error) {
        return next(error);
    }
}

export async function getMoodStats(req, res, next) {
    try {
        const period = req.query.period === "monthly" ? "monthly" : "weekly";
        const days = period === "monthly" ? 30 : 7;

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const moods = await Mood.find({
            userId: req.user.id,
            date: { $gte: startDate }
        }).sort({ date: 1 });

        const emotionCounts = {};
        const factorCounts = {};
        const dailySeriesMap = new Map();

        for (const entry of moods) {
            emotionCounts[entry.mood] = (emotionCounts[entry.mood] || 0) + 1;

            for (const factor of entry.factors || []) {
                factorCounts[factor] = (factorCounts[factor] || 0) + 1;
            }

            const dayKey = entry.date.toISOString().slice(0, 10);
            if (!dailySeriesMap.has(dayKey)) {
                dailySeriesMap.set(dayKey, { date: dayKey, count: 0, totalIntensity: 0, moods: [] });
            }
            const dayObj = dailySeriesMap.get(dayKey);
            dayObj.count += 1;
            dayObj.totalIntensity += entry.intensity ?? 5;
            dayObj.moods.push(entry.mood);
        }

        const dailySeries = Array.from(dailySeriesMap.values()).map((d) => ({
            date: d.date,
            count: d.count,
            averageIntensity: Number((d.totalIntensity / d.count).toFixed(2)),
            moods: d.moods
        }));

        return res.status(200).json({
            period,
            days,
            totalEntries: moods.length,
            emotionDistribution: emotionCounts,
            topFactors: factorCounts,
            dailySeries
        });
    } catch (error) {
        return next(error);
    }
}
