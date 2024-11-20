import mongoose from "mongoose";


const MessageSchema = new mongoose.Schema({
    recepient: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
    sender: {type: mongoose.Schema.Types.ObjectId, ref:"users"},
    content: { type: String, required: true },
    date: {type:Number, required: true}
})

export const MessageModel = mongoose.model("messages", MessageSchema)