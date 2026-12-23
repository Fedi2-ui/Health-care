import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import app from "../src/app.js";
import { resolveSafeDocumentPath, sanitizeOriginalName } from "../src/middlewares/upload.middleware.js";
import { detectCrisis, detectEmotions } from "../src/services/chatbot.service.js";
import { validateCreateAppointment } from "../src/validators/appointment.validator.js";
import { validateRegister } from "../src/validators/auth.validator.js";
import { validateCreateReport } from "../src/validators/community.validator.js";
import { validateCreateJournal } from "../src/validators/journal.validator.js";
import { validateCreateMood } from "../src/validators/mood.validator.js";

describe("MindCare Backend API & Services", () => {
    let server;
    let baseUrl;

    before(async () => {
        await new Promise((resolve) => {
            server = app.listen(0, () => {
                const { port } = server.address();
                baseUrl = `http://127.0.0.1:${port}`;
                resolve();
            });
        });
    });

    after(async () => {
        if (server) {
            await new Promise((resolve) => server.close(resolve));
        }
    });

    it("GET /api/health returns 200 ok", async () => {
        const res = await fetch(`${baseUrl}/api/health`);
        assert.equal(res.status, 200);
        const body = await res.json();
        assert.equal(body.status, "ok");
        assert.equal(body.service, "mindcare-backend");
    });

    it("GET /api/community/rules returns community guidelines", async () => {
        const res = await fetch(`${baseUrl}/api/community/rules`);
        assert.equal(res.status, 200);
        const body = await res.json();
        assert.ok(Array.isArray(body.rules));
        assert.ok(body.rules.length >= 3);
    });

    it("Protected routes reject unauthenticated requests with 401", async () => {
        for (const path of [
            "/api/dashboard",
            "/api/moods",
            "/api/journals",
            "/api/journals/shared",
            "/api/admin/stats",
            "/api/admin/psychologists/incomplete",
            "/api/psychologists/000000000000000000000001/documents/000000000000000000000002"
        ]) {
            const res = await fetch(`${baseUrl}${path}`);
            assert.equal(res.status, 401, `Expected 401 for ${path}`);
        }
        const uploadRes = await fetch(`${baseUrl}/api/psychologists/profile/documents`, {
            method: "POST"
        });
        assert.equal(uploadRes.status, 401);
    });

    it("Document upload helpers prevent path traversal and sanitize filenames", () => {
        assert.equal(resolveSafeDocumentPath("../secret.pdf"), null);
        assert.equal(resolveSafeDocumentPath("subdir/file.pdf"), null);
        assert.ok(resolveSafeDocumentPath("valid-file.pdf"));
        assert.equal(sanitizeOriginalName("../../mon diplôme?.pdf"), "mon dipl_me_.pdf");
    });

    it("Unknown route returns 404", async () => {
        const res = await fetch(`${baseUrl}/api/does-not-exist`);
        assert.equal(res.status, 404);
    });

    it("Validators catch invalid payloads and accept valid ones", () => {
        assert.ok(validateRegister({ email: "bad", password: "123" }).length > 0);
        assert.equal(
            validateRegister({
                nom: "Dupont",
                prenom: "Claire",
                email: "claire@example.com",
                password: "password123",
                telephone: "0600000000"
            }).length,
            0
        );

        assert.ok(validateCreateMood({ mood: "invalid_mood" }).length > 0);
        assert.equal(validateCreateMood({ mood: "calm", intensity: 7 }).length, 0);

        assert.ok(validateCreateJournal({ title: "" }).length > 0);
        assert.equal(validateCreateJournal({ title: "Ma journee", content: "Texte" }).length, 0);

        assert.ok(validateCreateAppointment({ psychologistId: "123", scheduledAt: "2020-01-01" }).length > 0);
        assert.equal(
            validateCreateAppointment({
                psychologistId: "123",
                scheduledAt: new Date(Date.now() + 86400000).toISOString(),
                mode: "en_ligne"
            }).length,
            0
        );

        assert.ok(validateCreateReport({ targetType: "invalid", reason: "spam" }).length > 0);
    });

    it("Chatbot detects crisis and emotions accurately", () => {
        assert.equal(detectCrisis("Je suis tres stresse pour mes examens"), false);
        assert.equal(detectCrisis("Je veux me suicider"), true);

        const emotions = detectEmotions("Je suis très stressé à cause de mes examens");
        assert.ok(emotions.some((e) => e.emotion === "stress"));
    });
});
