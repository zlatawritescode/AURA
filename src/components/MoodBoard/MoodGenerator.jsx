/* eslint-disable react/no-unknown-property */
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { generateJSON } from '../../services/ai';

const MoodGenerator = ({ agent, onClose }) => {
    const [moodData, setMoodData] = useState(null);
    const [loading, setLoading] = useState(false);

    const generateMoodBoard = async () => {
        setLoading(true);
        try {
            const prompt = `Generate a creative mood board visual description for an aura user with personality type: ${agent}.
            Return JSON format with:
            - colors: array of 4 hex codes
            - keywords: array of 4 adjectives
            - description: a short poetic description of the visual vibe (max 1 sentence)`;

            const data = await generateJSON(prompt);
            setMoodData(data);

        } catch (error) {
            console.error("Gen Error", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-md">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-[90%] max-w-2xl bg-white/10 border border-white/20 rounded-3xl p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden"
            >
                {/* Close */}
                <button onClick={onClose} className="absolute top-4 right-4 text-white/50 hover:text-white">✕</button>

                <h2 className="text-3xl text-white font-serif italic mb-6">Aura Mood Board <span className="text-xs bg-lime-400 text-black px-2 py-0.5 rounded ml-2">Nano Banana Pro</span></h2>

                {!moodData ? (
                    <div className="flex flex-col items-center justify-center h-64">
                        <p className="text-white/70 mb-6 text-center">Generate a unique aesthetic profile based on your {agent} aura.</p>
                        <button
                            onClick={generateMoodBoard}
                            disabled={loading}
                            className="px-8 py-3 bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-bold rounded-full shadow-[0_0_20px_rgba(0,255,255,0.4)] hover:scale-105 transition-transform"
                        >
                            {loading ? "Dreaming..." : "Generate with AI"}
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Colors */}
                        <div className="flex gap-4 h-32 w-full">
                            {moodData.colors.map((c, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="flex-1 rounded-2xl shadow-lg relative group cursor-pointer"
                                    style={{ backgroundColor: c }}
                                >
                                    <span className="absolute bottom-2 left-2 text-[10px] bg-black/20 text-white px-1 rounded opacity-0 group-hover:opacity-100">{c}</span>
                                </motion.div>
                            ))}
                        </div>

                        {/* Keywords */}
                        <div className="flex flex-wrap gap-2 justify-center">
                            {moodData.keywords.map((k, i) => (
                                <span key={i} className="px-3 py-1 bg-white/10 rounded-full text-white/90 text-sm border border-white/10 uppercase tracking-wider">{k}</span>
                            ))}
                        </div>

                        {/* Description */}
                        <p className="text-center text-white font-serif text-xl italic leading-relaxed">
                            "{moodData.description}"
                        </p>

                        <div className="flex justify-center mt-4">
                            <button onClick={() => setMoodData(null)} className="text-white/50 hover:text-white text-sm underline">Regenerate</button>
                        </div>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default MoodGenerator;
