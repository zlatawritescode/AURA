export const AESTHETIC_MODIFIERS = [
    "film grain",
    "dreamy",
    "y2k futuristic",
    "soft lighting",
    "kodak portra 400",
    "ethereal",
    "high fashion",
    "cinematic lighting",
    "moody",
    "glossy"
];

export const getStyledPrompt = (base) => {
    // Select 2 random modifiers to mix it up, preventing "same image" syndrome
    const shuffled = [...AESTHETIC_MODIFIERS].sort(() => 0.5 - Math.random());
    const mods = shuffled.slice(0, 2).join(", ");
    return `${base}, ${mods}, masterpiece, 8k, highly detailed`;
};
