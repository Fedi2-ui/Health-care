import express from "express";
import {
    createJournal,
    deleteJournal,
    getJournalById,
    getJournals,
    getSharedJournalsForPsychologist,
    shareJournalWithPsychologist,
    updateJournal
} from "../controllers/journal.controller.js";
import authMiddleware, {
    requireApprovedPsychologist,
    requirePsychologist
} from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { validateCreateJournal } from "../validators/journal.validator.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", getJournals);
router.get("/shared", requirePsychologist, requireApprovedPsychologist, getSharedJournalsForPsychologist);
router.post("/", validate(validateCreateJournal), createJournal);
router.get("/:id", getJournalById);
router.put("/:id", updateJournal);
router.delete("/:id", deleteJournal);
router.patch("/:id/share", shareJournalWithPsychologist);

export default router;
