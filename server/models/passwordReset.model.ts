import mongoose from "mongoose"

const PasswordResetSchema = new mongoose.Schema({
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    codeHash: { type: String, required: true },
    // TTL index only — do not also set `index: true` (conflicts with expireAfterSeconds).
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now },
})

PasswordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

const PasswordResetModel = mongoose.model("passwordResets", PasswordResetSchema)

export default PasswordResetModel
