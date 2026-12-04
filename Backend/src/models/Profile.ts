import mongoose from "mongoose";

const profileSchema = new mongoose.Schema(
    {
        key: { type: String, required: true, unique: true, default: "public" },
        displayName: { type: String, required: true, trim: true, maxlength: 100 },
        role: { type: String, required: true, trim: true, maxlength: 120 },
        institution: { type: String, required: true, trim: true, maxlength: 120 },
        location: { type: String, required: true, trim: true, maxlength: 120 },
        heroKicker: { type: String, required: true, trim: true, maxlength: 160 },
        heroSummary: { type: String, required: true, trim: true, maxlength: 1000 },
        aboutIntro: { type: String, required: true, trim: true, maxlength: 2000 },
        aboutHighlights: {
            type: [{
                label: { type: String, required: true, maxlength: 40 },
                heading: { type: String, required: true, maxlength: 120 },
                description: { type: String, required: true, maxlength: 1000 }
            }],
            default: []
        },
        focusAreas: { type: [String], default: [] },
        skills: {
            type: [{ title: { type: String, required: true }, items: { type: [String], default: [] } }],
            default: []
        },
        education: {
            type: [{
                period: { type: String, required: true },
                title: { type: String, required: true },
                place: { type: String, required: true },
                detail: { type: String, default: "" }
            }],
            default: []
        },
        experience: {
            type: [{
                period: { type: String, required: true },
                title: { type: String, required: true },
                organization: { type: String, required: true },
                description: { type: String, required: true }
            }],
            default: []
        },
        githubUrl: { type: String, default: "", maxlength: 2048 },
        linkedInUrl: { type: String, default: "", maxlength: 2048 },
        contactEmail: { type: String, default: "", maxlength: 254 }
    },
    { timestamps: true, strict: "throw" }
);

const Profile = mongoose.model("Profile", profileSchema);

export default Profile;
