import mongoose from "mongoose";

const articleViewSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        articleId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Article",
            required: true
        },
        viewedAt: {
            type: Date,
            default: Date.now
        }
    },
    { timestamps: true }
);

articleViewSchema.index({ userId: 1, articleId: 1 }, { unique: true });

const ArticleView = mongoose.model("ArticleView", articleViewSchema);

export default ArticleView;
