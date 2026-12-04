import mongoose from "mongoose";

const achievementSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            maxlength: 120,
            trim: true
        },
        type: {
            type: String,
            maxlength: 80,
            trim: true
        },
        issuer: {
            type: String,
            maxlength: 120,
            trim: true
        },
        date: {
            type: String,
            maxlength: 40,
            trim: true
        },
        description: {
            type: String,
            maxlength: 1200,
            trim: true
        },
        proofUrl: {
            type: String,
            maxlength: 2048,
            trim: true
        },
        image: {
            type: String,
            maxlength: 2048,
            trim: true
        },
        published: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true, strict: "throw" }
);

const Achievement = mongoose.model("Achievement", achievementSchema);

export default Achievement;
