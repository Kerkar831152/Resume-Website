import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    technologies: {
        type: [String],
        required: true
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

    githubUrl: {
        type: String
    },

    liveUrl: {
        type: String
    },

    image: {
        type: String
    }
});

const Project = mongoose.model("Project", projectSchema);

export default Project;