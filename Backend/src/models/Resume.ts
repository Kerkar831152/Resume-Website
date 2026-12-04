import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
    {
        key: { type: String, required: true, unique: true, default: "current" },
        filename: { type: String, required: true, default: "Vithal_Kerkar_Resume.pdf" },
        url: { type: String, required: true },
        pathname: { type: String, required: true },
        size: { type: Number, required: true },
        contentType: { type: String, required: true, enum: ["application/pdf"] }
    },
    { timestamps: true, strict: "throw" }
);

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;
