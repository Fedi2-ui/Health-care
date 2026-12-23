import mongoose from "mongoose";

const articleSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
        summary: { type: String, required: true, trim: true, maxlength: 500 },
        content: { type: String, required: true },
        category: {
            type: String,
            required: true,
            enum: ["stress", "sommeil", "emotions", "anxiete", "pleine_conscience", "estime_de_soi", "general"]
        },
        tags: { type: [String], default: [] },
        readTimeMinutes: { type: Number, min: 1, default: 5 },
        authorName: { type: String, trim: true, default: "Equipe MindCare" },
        isPublished: { type: Boolean, default: true },
        publishedAt: { type: Date, default: Date.now }
    },
    { timestamps: true }
);

const Article = mongoose.model("Article", articleSchema);

export default Article;
