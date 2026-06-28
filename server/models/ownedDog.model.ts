import mongoose, { Schema } from "mongoose"

const VaccinationSchema = new Schema({
    name: { type: String, required: true },
    date: { type: Date, required: true },
    notes: { type: String, default: "" },
})

const MedicalDocumentSchema = new Schema({
    title: { type: String, required: true },
    fileUrl: { type: String, required: true },
    category: {
        type: String,
        enum: ["vaccination", "test", "prescription", "other"],
        default: "other",
    },
    createdAt: { type: Date, default: Date.now },
})

const OwnedDogSchema = new mongoose.Schema({
    owner: { type: Schema.Types.ObjectId, ref: "users", required: true },
    name: { type: String, required: true },
    image: { type: String, default: "" },
    breed: { type: String, default: "" },
    weight: { type: Number },
    birthDate: { type: Date },
    age: { type: Number },
    ageUnit: { type: String, enum: ["months", "years"], default: "years" },
    size: { type: String, enum: ["small", "medium", "large"], default: "medium" },
    medicalInfo: { type: String, default: "" },
    vaccinations: [VaccinationSchema],
    documents: [MedicalDocumentSchema],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
})

OwnedDogSchema.pre("save", function () {
    this.updatedAt = new Date()
})

const OwnedDogModel = mongoose.model("ownedDogs", OwnedDogSchema)

export default OwnedDogModel
