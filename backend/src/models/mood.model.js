import mongoose from "mongoose";

export const MOOD_EMOTIONS = [
    "happy",
    "calm",
    "sad",
    "anxious",
    "stressed",
    "angry",
    "tired",
    "neutral",
    "excited",
    "hopeful"
];

const moodSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        mood: {
            type: String,
            enum: MOOD_EMOTIONS,
            required: true
        },
        intensity: {
            type: Number,
            min: 1,
            max: 10,
            default: 5
        },
        note: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },
        factors: {
            type: [String],
            default: []
        },
        date: {
            type: Date,
            default: Date.now,
            index: true
        }
    },
    { timestamps: true }
);

const Mood = mongoose.model("Mood", moodSchema);

export default Mood;
