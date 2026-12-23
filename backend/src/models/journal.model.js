import mongoose from "mongoose";

const journalSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },
        content: {
            type: String,
            required: true,
            maxlength: 10000
        },
        tags: {
            type: [String],
            default: []
        },
        date: {
            type: Date,
            default: Date.now,
            index: true
        },
        isPrivate: {
            type: Boolean,
            default: true
        },
        sharedWithPsychologistIds: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Psychologist"
            }
        ]
    },
    { timestamps: true }
);

const Journal = mongoose.model("Journal", journalSchema);

export default Journal;
