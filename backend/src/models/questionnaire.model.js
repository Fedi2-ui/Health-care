import mongoose from "mongoose";

const optionSchema = new mongoose.Schema(
    {
        label: { type: String, required: true, trim: true },
        score: { type: Number, required: true, min: 0 }
    },
    { _id: true }
);

const questionSchema = new mongoose.Schema(
    {
        text: { type: String, required: true, trim: true },
        order: { type: Number, default: 0 },
        options: {
            type: [optionSchema],
            validate: {
                validator: (arr) => Array.isArray(arr) && arr.length >= 2,
                message: "Chaque question doit contenir au moins 2 choix de reponse"
            }
        }
    },
    { _id: true }
);

const scoringRangeSchema = new mongoose.Schema(
    {
        minScore: { type: Number, required: true, min: 0 },
        maxScore: { type: Number, required: true, min: 0 },
        level: { type: String, required: true, trim: true },
        title: { type: String, required: true, trim: true },
        interpretation: { type: String, required: true, trim: true },
        recommendations: { type: [String], default: [] }
    },
    { _id: false }
);

const questionnaireSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
        description: { type: String, required: true, trim: true },
        category: {
            type: String,
            required: true,
            enum: ["stress", "sleep", "emotional_wellbeing", "emotion_management", "self_esteem", "other"]
        },
        disclaimer: {
            type: String,
            default: "Ce questionnaire est un outil indicatif de bien-etre et ne constitue en aucun cas un diagnostic medical ou psychologique."
        },
        questions: { type: [questionSchema], default: [] },
        scoringRanges: { type: [scoringRangeSchema], default: [] },
        isActive: { type: Boolean, default: true }
    },
    { timestamps: true }
);

const Questionnaire = mongoose.model("Questionnaire", questionnaireSchema);

export default Questionnaire;
