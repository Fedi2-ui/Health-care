import mongoose from "mongoose";

export const EXERCISE_CATEGORIES = [
    "respiration_guidee",
    "meditation",
    "relaxation_musculaire",
    "concentration",
    "sons_relaxants",
    "sommeil"
];

const exerciseSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
        description: { type: String, required: true, trim: true },
        category: {
            type: String,
            required: true,
            enum: EXERCISE_CATEGORIES
        },
        durationMinutes: { type: Number, required: true, min: 1, max: 180 },
        difficulty: {
            type: String,
            enum: ["debutant", "intermediaire", "avance"],
            default: "debutant"
        },
        instructions: { type: [String], default: [] },
        mediaUrl: { type: String, trim: true, default: "" },
        tags: { type: [String], default: [] },
        isActive: { type: Boolean, default: true }
    },
    { timestamps: true }
);

const Exercise = mongoose.model("Exercise", exerciseSchema);

export default Exercise;
