type InputRecord = Record<string, unknown>;

const projectCategories = [
    "Web Development",
    "Mobile Applications",
    "Hardware / IoT"
] as const;

const isRecord = (value: unknown): value is InputRecord =>
    typeof value === "object" && value !== null && !Array.isArray(value);

const cleanText = (value: unknown, maxLength: number): string | null => {
    if (typeof value !== "string") return null;
    const text = value.trim();
    if (text.length > maxLength || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(text)) return null;
    return text;
};

const optionalText = (value: unknown, maxLength: number): string | null => {
    if (value === undefined || value === null || value === "") return "";
    return cleanText(value, maxLength);
};

const validUrl = (value: unknown, maxLength = 2048): string | null => {
    const text = optionalText(value, maxLength);
    if (text === null || text === "") return text;
    try {
        const url = new URL(text);
        return url.protocol === "http:" || url.protocol === "https:" ? text : null;
    } catch {
        return null;
    }
};

const validPublished = (value: unknown): boolean | null =>
    value === undefined ? true : typeof value === "boolean" ? value : null;

export interface ProjectInput {
    title: string;
    description: string;
    technologies: string[];
    category: typeof projectCategories[number];
    featured: boolean;
    published: boolean;
    githubUrl: string;
    liveUrl: string;
    image: string;
}

export function parseProjectInput(value: unknown): ProjectInput | null {
    if (!isRecord(value)) return null;

    const title = cleanText(value.title, 100);
    const description = cleanText(value.description, 1500);
    const category = value.category === undefined ? projectCategories[0] : value.category;
    const technologies = value.technologies;
    const featured = value.featured === undefined ? false : value.featured;
    const published = validPublished(value.published);
    const githubUrl = validUrl(value.githubUrl);
    const liveUrl = validUrl(value.liveUrl);
    const image = validUrl(value.image);

    if (
        !title ||
        !description ||
        !Array.isArray(technologies) ||
        technologies.length < 1 ||
        technologies.length > 30 ||
        !technologies.every((item) => typeof item === "string" && item.trim().length > 0 && item.trim().length <= 50) ||
        typeof category !== "string" ||
        !projectCategories.includes(category as ProjectInput["category"]) ||
        typeof featured !== "boolean" ||
        published === null ||
        githubUrl === null ||
        liveUrl === null ||
        image === null
    ) {
        return null;
    }

    return {
        title,
        description,
        technologies: technologies.map((item) => (item as string).trim()),
        category: category as ProjectInput["category"],
        featured,
        published,
        githubUrl,
        liveUrl,
        image
    };
}

export interface AchievementInput {
    title: string;
    type: string;
    issuer: string;
    date: string;
    description: string;
    proofUrl: string;
    image: string;
    published: boolean;
}

export function parseAchievementInput(value: unknown): AchievementInput | null {
    if (!isRecord(value)) return null;

    const title = cleanText(value.title, 120);
    const type = optionalText(value.type, 80);
    const issuer = optionalText(value.issuer, 120);
    const date = optionalText(value.date, 40);
    const description = optionalText(value.description, 1200);
    const proofUrl = validUrl(value.proofUrl);
    const image = validUrl(value.image);
    const published = validPublished(value.published);

    if (
        !title ||
        type === null ||
        issuer === null ||
        date === null ||
        description === null ||
        proofUrl === null ||
        image === null ||
        published === null
    ) {
        return null;
    }

    return { title, type, issuer, date, description, proofUrl, image, published };
}

interface ProfileEntry {
    title: string;
    items?: string[];
    period?: string;
    place?: string;
    detail?: string;
    organization?: string;
    description?: string;
}

export interface ProfileInput {
    displayName: string;
    role: string;
    institution: string;
    location: string;
    heroKicker: string;
    heroSummary: string;
    aboutIntro: string;
    aboutHighlights: Array<{ label: string; heading: string; description: string }>;
    focusAreas: string[];
    skills: Array<{ title: string; items: string[] }>;
    education: Array<{ period: string; title: string; place: string; detail: string }>;
    experience: Array<{ period: string; title: string; organization: string; description: string }>;
    githubUrl: string;
    linkedInUrl: string;
    contactEmail: string;
}

function parseStringList(value: unknown, maxItems: number, maxLength: number): string[] | null {
    if (!Array.isArray(value) || value.length > maxItems) return null;
    const items = value.map((item) => cleanText(item, maxLength));
    if (items.some((item) => !item)) return null;
    return items as string[];
}

function parseSkills(value: unknown): ProfileInput["skills"] | null {
    if (!Array.isArray(value) || value.length > 20) return null;
    const skills = value.map((entry) => {
        if (!isRecord(entry)) return null;
        const title = cleanText(entry.title, 80);
        const items = parseStringList(entry.items, 30, 50);
        return title && items && items.length ? { title, items } : null;
    });
    return skills.some((skill) => !skill) ? null : skills as ProfileInput["skills"];
}

function parseEducation(value: unknown): ProfileInput["education"] | null {
    if (!Array.isArray(value) || value.length > 20) return null;
    const entries = value.map((entry) => {
        if (!isRecord(entry)) return null;
        const period = cleanText(entry.period, 80);
        const title = cleanText(entry.title, 120);
        const place = cleanText(entry.place, 120);
        const detail = optionalText(entry.detail, 240);
        return period && title && place && detail !== null ? { period, title, place, detail } : null;
    });
    return entries.some((entry) => !entry) ? null : entries as ProfileInput["education"];
}

function parseAboutHighlights(value: unknown): ProfileInput["aboutHighlights"] | null {
    if (!Array.isArray(value) || value.length > 12) return null;
    const entries = value.map((entry) => {
        if (!isRecord(entry)) return null;
        const label = cleanText(entry.label, 40);
        const heading = cleanText(entry.heading, 120);
        const description = cleanText(entry.description, 1000);
        return label && heading && description ? { label, heading, description } : null;
    });
    return entries.some((entry) => !entry) ? null : entries as ProfileInput["aboutHighlights"];
}

function parseExperience(value: unknown): ProfileInput["experience"] | null {
    if (!Array.isArray(value) || value.length > 30) return null;
    const entries = value.map((entry) => {
        if (!isRecord(entry)) return null;
        const period = cleanText(entry.period, 80);
        const title = cleanText(entry.title, 120);
        const organization = cleanText(entry.organization, 120);
        const description = cleanText(entry.description, 1200);
        return period && title && organization && description
            ? { period, title, organization, description }
            : null;
    });
    return entries.some((entry) => !entry) ? null : entries as ProfileInput["experience"];
}

export function parseProfileInput(value: unknown): ProfileInput | null {
    if (!isRecord(value)) return null;

    const displayName = cleanText(value.displayName, 100);
    const role = cleanText(value.role, 120);
    const institution = cleanText(value.institution, 120);
    const location = cleanText(value.location, 120);
    const heroKicker = cleanText(value.heroKicker, 160);
    const heroSummary = cleanText(value.heroSummary, 1000);
    const aboutIntro = cleanText(value.aboutIntro, 2000);
    const aboutHighlights = parseAboutHighlights(value.aboutHighlights);
    const focusAreas = parseStringList(value.focusAreas, 20, 80);
    const skills = parseSkills(value.skills);
    const education = parseEducation(value.education);
    const experience = parseExperience(value.experience);
    const githubUrl = validUrl(value.githubUrl);
    const linkedInUrl = validUrl(value.linkedInUrl);
    const contactEmail = optionalText(value.contactEmail, 254);

    if (
        !displayName ||
        !role ||
        !institution ||
        !location ||
        !heroKicker ||
        !heroSummary ||
        !aboutIntro ||
        !aboutHighlights ||
        !focusAreas ||
        !skills ||
        !education ||
        !experience ||
        githubUrl === null ||
        linkedInUrl === null ||
        contactEmail === null ||
        (contactEmail !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail))
    ) {
        return null;
    }

    return {
        displayName,
        role,
        institution,
        location,
        heroKicker,
        heroSummary,
        aboutIntro,
        aboutHighlights,
        focusAreas,
        skills,
        education,
        experience,
        githubUrl,
        linkedInUrl,
        contactEmail
    };
}
