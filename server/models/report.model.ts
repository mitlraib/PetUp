import mongoose from "mongoose";

const ReportSchema = new mongoose.Schema({
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
    targetUser: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
    message: { type: mongoose.Schema.Types.ObjectId, ref: "messages" },
    reason: { type: String, required: true, trim: true },
    details: { type: String, default: "", trim: true },
    status: { type: String, default: "open", enum: ["open", "reviewed", "resolved"] },
    adminNotes: { type: String, default: "", trim: true },
    reviewedAt: { type: Number },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
    createdAt: { type: Number, required: true }
})

const ReportModel = mongoose.model("reports", ReportSchema)

export default ReportModel
