

import mongoose, { Schema } from "mongoose";
import { hashPassword, checkPw } from "../utils";
import DogModel from "./dog.model";

interface User {
    firstName: string
    lastName: string
    email: string
    password: string
    tel: number
    experience: string
    aboutYou: string
    dogs: Array<typeof DogModel | string>
    likes: Array<typeof DogModel | string>
    dislikes: Array<typeof DogModel | string>
    blockedUsers: Array<string>
    comparePassword: (otherPass: string) => boolean
    image: string
}

const UserSchema = new mongoose.Schema<User>({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    dogs: [{ type: Schema.Types.ObjectId, ref: "dogs" }],
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    tel: { type: Number, required: true },
    experience: { type: String, required: false, default: "" },
    aboutYou: { type: String, required: false, default: "" },
    image: { type: String, required:false, default: ""},
    likes: [{ type: Schema.Types.ObjectId, ref: "dogs" }],
    dislikes: [{ type: Schema.Types.ObjectId, ref: "dogs" }],
    blockedUsers: [{ type: Schema.Types.ObjectId, ref: "users" }]
})

// Never send the password hash to the client — applies to every JSON response
// (including populated users) and to toObject().
function stripPassword(_doc: unknown, ret: Record<string, any>) {
    delete ret.password
    return ret
}
UserSchema.set("toJSON", { transform: stripPassword })
UserSchema.set("toObject", { transform: stripPassword })
UserSchema.pre('save', function () {
    if (this.isModified("password")) {
        this.password = hashPassword(this.password)
    }
})

UserSchema.methods.comparePassword = function (passOther: string) {
    return checkPw(this.password, passOther)
}

const UserModel = mongoose.model("users", UserSchema)

export default UserModel