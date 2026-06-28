


import mongoose from "mongoose";


const DogSchema = new mongoose.Schema({
    name: { type: String, required: true },
    location: { type: String, required: true },
    description: { type: String, required: true },
    age: { type: Number, required: false, default: null },
    ageUnknown: { type: Boolean, default: false },
    image: { type: String, required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: false },
    male: { type: Boolean, required: false, default: null },
    indoor: { type: Boolean, required: false, default: null },
    trained: { type: Boolean, required: false, default: null },
    vaccinated: { type: Boolean, required: false, default: null },
    pottyTrained: { type: Boolean, required: false, default: null },
    hypoallergenic: { type: Boolean, required: false, default: null },
    sterilized: { type: Boolean, required: false, default: null },
    puppy: { type: Boolean, default: false },
    breed: [{ type: String }],
    breedUnknown: { type: Boolean, default: false },
    size: { type: String, enum: ['small', 'medium', 'large'], required: false },
    sizeUnknown: { type: Boolean, default: false },
    contactName: { type: String, required: true },
    contactTel: { type: String, required: true },
    isOrganization: { type: Boolean, default: false },
    organizationWebsite: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },
})


const DogModel = mongoose.model('dogs', DogSchema)


export default DogModel
