import bcrypt from "bcrypt";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        nom: { type: String, required: true, trim: true },
        prenom: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        password: { type: String, required: true, minlength: 6, select: false },
        telephone: { type: String, required: true, trim: true },
        role: {
            type: String,
            required: true,
            enum: ["admin", "user", "psychologist"],
            default: "user"
        },
        isActive: { type: Boolean, default: true },
        isEmailVerified: { type: Boolean, default: false },
        emailVerificationToken: { type: String, select: false, default: null },
        emailVerificationExpires: { type: Date, select: false, default: null },
        resetPasswordToken: { type: String, select: false, default: null },
        resetPasswordExpires: { type: Date, select: false, default: null },
        tokenVersion: { type: Number, default: 0 },
        bio: { type: String, trim: true, maxlength: 500, default: "" },
        dateOfBirth: { type: Date, default: null },
        preferences: {
            notificationsEnabled: { type: Boolean, default: true },
            dailyMoodReminder: { type: Boolean, default: true }
        }
    },
    { timestamps: true }
);

userSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return;
    }
    this.password = await bcrypt.hash(this.password, 10);
});

const User = mongoose.model("User", userSchema);

export default User;
