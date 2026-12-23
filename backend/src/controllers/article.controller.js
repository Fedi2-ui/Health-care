import Article from "../models/article.model.js";
import ArticleView from "../models/articleView.model.js";

export async function getArticles(req, res, next) {
    try {
        const filter = { isPublished: true };
        if (req.query.category) filter.category = req.query.category;
        if (req.query.search?.trim()) {
            const regex = new RegExp(req.query.search.trim(), "i");
            filter.$or = [{ title: regex }, { summary: regex }, { tags: regex }];
        }

        const articles = await Article.find(filter).sort({ publishedAt: -1 });
        return res.status(200).json({ articles });
    } catch (error) {
        return next(error);
    }
}

export async function getArticleById(req, res, next) {
    try {
        const article = await Article.findOne({ _id: req.params.id, isPublished: true });
        if (!article) {
            return res.status(404).json({ message: "Article introuvable" });
        }

        if (req.user?.id) {
            await ArticleView.findOneAndUpdate(
                { userId: req.user.id, articleId: article._id },
                { viewedAt: new Date() },
                { upsert: true, new: true }
            );
        }

        return res.status(200).json({ article });
    } catch (error) {
        return next(error);
    }
}
