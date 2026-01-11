const STORAGE_KEY = 'aura_data_v1';

export const getStorage = () => {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : {
            agent: null,
            quizAnswers: [],
            visionBoard: [],
            achievements: [],
            identity: {
                name: 'Guest',
                song: 'N/A',
                aesthetic: 'Frutiger Aero'
            }
        };
    } catch (e) {
        console.error("Storage Error", e);
        return {};
    }
};

export const saveStorage = (data) => {
    try {
        const current = getStorage();
        const merged = { ...current, ...data };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch (e) {
        console.error("Save Error", e);
    }
};

export const clearStorage = () => {
    localStorage.removeItem(STORAGE_KEY);
};
