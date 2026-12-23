import mongoose from "mongoose";

const chatMessageSchema = new mongoose.Schema(
    {
        role: {
            type: String,
            enum: ["user", "assistant", "system"],
            required: true
        },
        content: {
            type: String,
            required: true,
            maxlength: 8000
        },
        detectedEmotions: {
            type: [String],
            default: []
        },
        isCrisis: {
            type: Boolean,
            default: false
        },
        suggestProfessionalHelp: {
            type: Boolean,
            default: false
        },
        suggestedExercises: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Exercise"
            }
        ],
        suggestedArticles: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Article"
            }
        ],
        createdAt: {
            type: Date,
            default: Date.now
        }
    },
    { _id: true }
);

const chatSessionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        title: {
            type: String,
            trim: true,
            default: "Nouvelle conversation"
        },
        messages: {
            type: [chatMessageSchema],
            default: []
        },
        lastMessageAt: {
            type: Date,
            default: Date.now
        }
    },
    { timestamps: true }
);

const ChatSession = mongoose.model("ChatSession", chatSessionSchema);

export default ChatSession;
