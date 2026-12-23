import cors from "cors";
import express from "express";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";
import adminRoutes from "./routes/admin.routes.js";
import appointmentRoutes from "./routes/appointment.routes.js";
import articleRoutes from "./routes/article.routes.js";
import authRoutes from "./routes/auth.routes.js";
import chatbotRoutes from "./routes/chatbot.routes.js";
import communityRoutes from "./routes/community.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import exerciseRoutes from "./routes/exercise.routes.js";
import journalRoutes from "./routes/journal.routes.js";
import moodRoutes from "./routes/mood.routes.js";
import psychologistRoutes from "./routes/psychologist.routes.js";
import questionnaireRoutes from "./routes/questionnaire.routes.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok", service: "mindcare-backend" });
});

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/moods", moodRoutes);
app.use("/api/journals", journalRoutes);
app.use("/api/questionnaires", questionnaireRoutes);
app.use("/api/chatbot", chatbotRoutes);
app.use("/api/exercises", exerciseRoutes);
app.use("/api/articles", articleRoutes);
app.use("/api/psychologists", psychologistRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/community", communityRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
