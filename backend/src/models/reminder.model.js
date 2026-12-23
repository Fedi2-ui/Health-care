import mongoose from "mongoose";

const reminderSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        title: { type: String, required: true, trim: true, maxlength: 150 },
        message: { type: String, trim: true, maxlength: 500, default: "" },
        type: {
            type: String,
            enum: ["mood", "journal", "exercise", "appointment", "custom"],
            default: "custom"
        },
        time: { type: String, required: true, trim: true }, // e.g. "09:00"
        daysOfWeek: {
            type: [Number],
            default: [0, 1, 2, 3, 4, 5, 6] // 0 = Sunday .. 6 = Saturday
        },
        isActive: { type: Boolean, default: true }
    },
    { timestamps: true }
);

const Reminder = mongoose.model("Reminder", reminderSchema);

export default Reminder;
