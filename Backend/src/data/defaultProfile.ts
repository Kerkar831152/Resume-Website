import type { ProfileInput } from "../utils/validation.js";

const defaultProfile: ProfileInput = {
    displayName: "Vithal Kerkar",
    role: "Second-year CSE student",
    institution: "Goa Engineering College",
    location: "Goa, India",
    heroKicker: "Full-stack developer · software builder",
    heroSummary: "Computer Science Engineering student building thoughtful interfaces and reliable software for practical problems.",
    aboutIntro: "I’m a second-year Computer Science and Engineering student at Goa Engineering College. I learn by building useful software and understanding the systems behind it.",
    aboutHighlights: [
        {
            label: "01 / BUILD",
            heading: "From interface to API",
            description: "I enjoy full-stack work, especially connecting a clear user experience with reliable backend logic. My project work includes RepLock, AshenAudit, and AcadFlow."
        },
        {
            label: "02 / EXPLORE",
            heading: "Practical, security-aware tools",
            description: "I’m interested in AI/ML integration, automation, developer tooling, and making software workflows more dependable."
        },
        {
            label: "03 / GROW",
            heading: "Systems beyond the code",
            description: "I’m exploring DevOps and MLOps to learn how applications and machine-learning systems are deployed, monitored, and maintained."
        }
    ],
    focusAreas: [
        "Full-stack development",
        "FastAPI",
        "AI/ML integration",
        "Automation",
        "Repository security"
    ],
    skills: [
        { title: "Programming", items: ["Python", "JavaScript", "TypeScript", "C++"] },
        { title: "Backend", items: ["FastAPI", "Node.js", "Express", "REST APIs", "Pydantic", "SQLAlchemy", "Alembic"] },
        { title: "Frontend", items: ["React", "Vite", "Tailwind CSS"] },
        { title: "Databases", items: ["PostgreSQL", "MongoDB"] },
        {
            title: "Linux & development tools",
            items: ["Linux fundamentals", "Ubuntu (WSL)", "Linux terminal & file operations", "Git", "GitHub", "PowerShell"]
        },
        { title: "AI & local development", items: ["Ollama", "Qwen local models", "Basic conversational AI integration"] }
    ],
    education: [
        {
            period: "Second year",
            title: "Computer Science Engineering",
            place: "Goa Engineering College",
            detail: "Undergraduate studies"
        }
    ],
    experience: [],
    githubUrl: "https://github.com/Kerkar831152",
    linkedInUrl: "",
    contactEmail: ""
};

export default defaultProfile;
