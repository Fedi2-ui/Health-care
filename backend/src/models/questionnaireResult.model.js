import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
    {
        questionId: { type: mongoose.Schema.Types.ObjectId, required: true },
        optionId: { type: mongoose.Schema.Types.ObjectId, required: true },
        score: { type: Number, required: true, min: 0 }
    },
    { _id: false }
);

const questionnaireResultSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        questionnaireId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Questionnaire",
            required: true,
            index: true
        },
        answers: { type: [answerSchema], required: true },
        totalScore: { type: Number, required: true, min: 0 },
        maxPossibleScore: { type: Number, required: true, min: 0 },
        level: { type: String, required: true },
        resultTitle: { type: String, required: true },
        interpretation: { type: String, required: true },
        recommendations: { type: [String], default: [] },
        disclaimer: { type: String, required: true },
        completedAt: { type: Date, default: Date.now, index: true }
    },
    { timestamps: true }
);

const QuestionnaireResult = mongoose.model("QuestionnaireResult", questionnaireResultSchema);

export default QuestionnaireResult;
