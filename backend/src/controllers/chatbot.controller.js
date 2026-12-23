import ChatSession from "../models/chatSession.model.js";
import { generateAssistantReply } from "../services/chatbot.service.js";

export async function sendMessage(req, res, next) {
    try {
        const { message, sessionId } = req.body;
        if (!message?.trim()) {
            return res.status(400).json({ message: "Le message ne peut pas etre vide" });
        }

        let session;
        if (sessionId) {
            session = await ChatSession.findOne({ _id: sessionId, userId: req.user.id });
            if (!session) {
                return res.status(404).json({ message: "Session de conversation introuvable" });
            }
        } else {
            session = new ChatSession({
                userId: req.user.id,
                title: message.trim().slice(0, 60)
            });
        }

        session.messages.push({
            role: "user",
            content: message.trim()
        });

        const assistantPayload = await generateAssistantReply(message.trim());

        session.messages.push({
            role: "assistant",
            ...assistantPayload
        });
        session.lastMessageAt = new Date();

        await session.save();
        await session.populate([
            { path: "messages.suggestedExercises", select: "title slug category durationMinutes" },
            { path: "messages.suggestedArticles", select: "title slug category readTimeMinutes" }
        ]);

        const latestAssistantMessage = session.messages[session.messages.length - 1];

        return res.status(200).json({
            sessionId: session.id,
            reply: latestAssistantMessage
        });
    } catch (error) {
        return next(error);
    }
}

export async function getSessions(req, res, next) {
    try {
        const sessions = await ChatSession.find({ userId: req.user.id })
            .select("title lastMessageAt createdAt")
            .sort({ lastMessageAt: -1 });
        return res.status(200).json({ sessions });
    } catch (error) {
        return next(error);
    }
}

export async function getSessionById(req, res, next) {
    try {
        const session = await ChatSession.findOne({
            _id: req.params.id,
            userId: req.user.id
        }).populate([
            { path: "messages.suggestedExercises", select: "title slug category durationMinutes" },
            { path: "messages.suggestedArticles", select: "title slug category readTimeMinutes" }
        ]);

        if (!session) {
            return res.status(404).json({ message: "Session de conversation introuvable" });
        }
        return res.status(200).json({ session });
    } catch (error) {
        return next(error);
    }
}

export async function deleteSession(req, res, next) {
    try {
        const session = await ChatSession.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });
        if (!session) {
            return res.status(404).json({ message: "Session introuvable" });
        }
        return res.status(200).json({ message: "Conversation supprimee" });
    } catch (error) {
        return next(error);
    }
}
