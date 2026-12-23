import mongoose from "mongoose";

const exerciseProgressSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        exerciseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Exercise",
            required: true,
            index: true
        },
        durationCompletedMinutes: { type: Number, min: 1, default: 5 },
        moodBefore: { type: String, trim: true, default: "" },
        moodAfter: { type: String, trim: true, default: "" },
        notes: { type: String, trim: true, maxlength: 500, default: "" },
        completedAt: { type: Date, default: Date.now, index: true }
    },
    { timestamps: true }
);

const ExerciseProgress = mongoose.model("ExerciseProgress", exerciseProgressSchema);

export default ExerciseProgress;
