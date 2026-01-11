const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;
const SITE_URL = 'http://localhost:5173'; // Optional for OpenRouter
const SITE_NAME = 'AuraOS'; // Optional for OpenRouter

/**
 * Centalized AI Service for AuraOS
 * Uses OpenRouter to access Gemini models (or others)
 */

// Safety fallback if key is missing
if (!OPENROUTER_API_KEY) {
    console.warn("⚠️ Mising VITE_OPENROUTER_API_KEY in .env");
}

/**
 * Generic Chat Completion call to OpenRouter
 * @param {Array} messages - [{role: 'user', content: '...'}]
 * @param {String} model - default 'google/gemini-2.0-flash-exp:free'
 * @returns {Promise<String>} - The text content response
 */
export const chatCompletion = async (messages, model = "google/gemini-3-pro-image-preview") => {
    try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                "HTTP-Referer": SITE_URL,
                "X-Title": SITE_NAME,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                "model": model,
                "messages": messages,
                "top_p": 1,
                "temperature": 0.8,
                "repetition_penalty": 1
            })
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.error?.message || `API Error: ${response.status}`);
        }

        const data = await response.json();
        return data.choices[0]?.message?.content || "";

    } catch (error) {
        console.error("AI Service Error:", error);
        throw error;
    }
};

/**
 * Helper for Single Prompt text generation
 * @param {String} prompt 
 * @param {String} systemInstruction 
 */
export const generateText = async (prompt, systemInstruction = "You are a helpful AI assistant.") => {
    const messages = [
        { role: "system", content: systemInstruction },
        { role: "user", content: prompt }
    ];
    return await chatCompletion(messages);
};

/**
 * Helper for JSON Generation (force JSON structure in prompt)
 * @param {String} prompt 
 */
export const generateJSON = async (prompt) => {
    const jsonPrompt = `${prompt} \n\n IMPORTANT: Return ONLY valid JSON. No markdown, no backticks.`;
    const text = await generateText(jsonPrompt, "You are a JSON generator. Output only raw JSON.");

    // Cleanup simple markdown if model ignores instruction
    const cleanText = text.replace(/```json|```/g, '').trim();
    return JSON.parse(cleanText);
};
