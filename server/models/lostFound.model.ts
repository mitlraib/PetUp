import mongoose, { Schema } from "mongoose"

const LostFoundSchema = new mongoose.Schema({
    type: { type: String, enum: ["lost", "found"], required: true },
    reporter: { type: Schema.Types.ObjectId, ref: "users", required: true },
    dogName: { type: String, required: true },
    image: { type: String, default: "" },
    breed: { type: String, default: "" },
    size: { type: String, enum: ["small", "medium", "large"], default: "medium" },
    age: { type: Number },
    ageUnit: { type: String, enum: ["months", "years"], default: "years" },
    description: { type: String, default: "" },
    location: { type: String, required: true },
    contactName: { type: String, required: true },
    contactTel: { type: String, required: true },
    status: { type: String, enum: ["active", "resolved"], default: "active" },
    createdAt: { type: Date, default: Date.now },
})

const LostFoundModel = mongoose.model("lostFoundPosts", LostFoundSchema)

export default LostFoundModel
