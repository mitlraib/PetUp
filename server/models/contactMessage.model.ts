import mongoose, { Schema } from "mongoose"

const ContactMessageSchema = new mongoose.Schema({
    user: { type: Schema.Types.ObjectId, ref: "users", required: true },
    userEmail: { type: String, required: true },
    userName: { type: String, required: true },
    message: { type: String, required: true },
    emailSent: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
})

const ContactMessageModel = mongoose.model("contactMessages", ContactMessageSchema)

export default ContactMessageModel
