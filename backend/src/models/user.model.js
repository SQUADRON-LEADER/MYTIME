import mongoose, { Schema } from "mongoose";

const userScheme = new Schema(
    {
        name: { type: String, required: true },
        username: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        recovery: String, // SHA-256 of the one-time recovery code
        sessions: [{ _id: false, hash: { type: String, index: true }, expires: Date }]
    }
)

const User = mongoose.model("User", userScheme);

export { User };