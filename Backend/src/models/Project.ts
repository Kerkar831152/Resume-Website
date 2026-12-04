import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1500
    },

    technologies: {
        type: [String],
        required: true,
        validate: {
            validator: (items: string[]) => items.length > 0 && items.length <= 30 && items.every((item) => item.length <= 50),
            message: "Provide between 1 and 30 technologies, each no longer than 50 characters."
        }
    },

    category: {
        type: String,
        enum: ["Web Development", "Mobile Applications", "Hardware / IoT"],
        default: "Web Development"
    },

    featured: {
        type: Boolean,
        default: false
    },

    published: {
        type: Boolean,
        default: true
    },

    githubUrl: {
        type: String,
        maxlength: 2048
    },

    liveUrl: {
        type: String,
        maxlength: 2048
    },

    image: {
        type: String,
        maxlength: 2048
    }
}, { timestamps: true, strict: "throw" });

const Project = mongoose.model("Project", projectSchema);

export default Project;