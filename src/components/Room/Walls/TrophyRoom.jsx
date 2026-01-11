/* eslint-disable react/no-unknown-property */
import React, { useState, useEffect } from 'react';
import { Html } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';

const TrophyShelf = ({ position }) => (
    <mesh position={position}>
        <boxGeometry args={[4, 0.1, 1]} />
        <meshStandardMaterial color="#ffffff" metalness={0.2} roughness={0.1} transparent opacity={0.6} />
    </mesh>
);

const TrophyRoom = ({ active }) => {
    const [entries, setEntries] = useState([]);
    const [selectedEntry, setSelectedEntry] = useState(null);
    const [isCreating, setIsCreating] = useState(false);
    const [newEntry, setNewEntry] = useState({
        icon: '🏆',
        name: '',
        date: new Date().toISOString().split('T')[0],
        content: ''
    });

    const AVAILABLE_ICONS = ['🏆', '🌟', '💎', '👑', '🎯', '🔥', '✨', '💫', '🌈', '🦋', '🌸', '🎨', '📚', '🎵', '💖', '⭐'];

    useEffect(() => {
        const saved = localStorage.getItem('aura-diary-entries');
        if (saved) {
            try {
                setEntries(JSON.parse(saved));
            } catch (e) {
                console.error('Failed to load diary entries:', e);
            }
        }
    }, []);

    useEffect(() => {
        if (entries.length > 0) {
            localStorage.setItem('aura-diary-entries', JSON.stringify(entries));
        }
    }, [entries]);

    const handleCreateEntry = () => {
        if (!newEntry.name.trim()) {
            setNewEntry(prev => ({ ...prev, error: 'Please identify this memory with a name' }));
            return;
        }

        const entry = {
            ...newEntry,
            id: Date.now(),
            createdAt: new Date().toISOString(),
            error: undefined // Don't save error state
        };

        setEntries([...entries, entry]);
        setNewEntry({
            icon: '🏆',
            name: '',
            date: new Date().toISOString().split('T')[0],
            content: '',
            error: null
        });
        setIsCreating(false);
    };

    const deleteEntry = (id) => {
        setEntries(entries.filter(e => e.id !== id));
        setSelectedEntry(null);
    };

    const handleReset = () => {
        if (confirm("Clear your entire diary? All entries will be lost forever.")) {
            setEntries([]);
            setSelectedEntry(null);
            setIsCreating(false);
            localStorage.removeItem('aura-diary-entries');
        }
    };

    return (
        <group>
            <TrophyShelf position={[0, 1, 0.5]} />
            <TrophyShelf position={[0, -0.5, 0.5]} />
            <TrophyShelf position={[0, -2, 0.5]} />

            <Html transform position={[0, 0, 0.6]} scale={0.5} style={{ opacity: active ? 1 : 0.8, pointerEvents: active ? 'auto' : 'none' }}>
                <div
                    className="w-[800px] h-[700px] bg-gradient-to-br from-purple-900/40 to-pink-900/40 backdrop-blur-xl p-8 rounded-[2rem] border-2 border-white/20 shadow-2xl overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                >
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h2 className="text-4xl text-white font-bold drop-shadow-lg">My Aura Diary</h2>
                            <button
                                onClick={(e) => { e.stopPropagation(); handleReset(); }}
                                className="text-xs text-white/40 hover:text-red-300 underline mt-1 cursor-pointer"
                            >
                                Clear All Entries
                            </button>
                        </div>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                console.log("Creating new entry...");
                                setIsCreating(true);
                                setSelectedEntry(null);
                            }}
                            onPointerDown={(e) => e.stopPropagation()}
                            className="px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full font-bold text-white hover:scale-105 transition-transform shadow-lg"
                        >
                            + New Entry
                        </button>
                    </div>

                    <div className="h-[580px] overflow-y-auto">
                        {!isCreating && !selectedEntry && (
                            <div className="grid grid-cols-4 gap-4">
                                {entries.map((entry) => (
                                    <motion.div
                                        key={entry.id}
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="flex flex-col items-center gap-2 p-4 bg-white/10 rounded-xl border border-white/20 cursor-pointer hover:bg-white/20 hover:scale-105 transition-all group"
                                        onClick={(e) => { e.stopPropagation(); setSelectedEntry(entry); }}
                                        onPointerDown={(e) => e.stopPropagation()}
                                    >
                                        <div className="text-5xl">{entry.icon}</div>
                                        <div className="text-center">
                                            <div className="text-white font-bold text-sm truncate w-full">{entry.name}</div>
                                            <div className="text-white/50 text-xs">{new Date(entry.date).toLocaleDateString()}</div>
                                        </div>
                                    </motion.div>
                                ))}

                                {entries.length === 0 && (
                                    <div className="col-span-4 flex flex-col items-center justify-center h-64 text-white/40">
                                        <div className="text-6xl mb-4">📖</div>
                                        <p className="text-lg">Your diary is empty</p>
                                        <p className="text-sm">Click "New Entry" to start writing!</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {isCreating && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white/10 rounded-xl p-6 border border-white/20"
                                onClick={(e) => e.stopPropagation()}
                                onPointerDown={(e) => e.stopPropagation()}
                            >
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-2xl text-white font-bold">New Diary Entry</h3>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setIsCreating(false); }}
                                        onPointerDown={(e) => e.stopPropagation()}
                                        className="text-white/60 hover:text-white text-2xl"
                                    >
                                        ✕
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    {/* Error Message Display */}
                                    {newEntry.error && (
                                        <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-2 rounded-lg text-sm">
                                            ⚠️ {newEntry.error}
                                        </div>
                                    )}

                                    <div>
                                        <label className="text-white/70 text-sm mb-2 block">Choose Icon</label>
                                        <div className="grid grid-cols-8 gap-2">
                                            {AVAILABLE_ICONS.map(icon => (
                                                <button
                                                    key={icon}
                                                    onClick={(e) => { e.stopPropagation(); setNewEntry({ ...newEntry, icon }); }}
                                                    onPointerDown={(e) => e.stopPropagation()}
                                                    className={`text-3xl p-3 rounded-lg transition-all ${newEntry.icon === icon ? 'bg-purple-500 scale-110' : 'bg-white/5 hover:bg-white/10'}`}
                                                >
                                                    {icon}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-white/70 text-sm mb-2 block">Entry Name</label>
                                        <input
                                            type="text"
                                            value={newEntry.name}
                                            onChange={(e) => { e.stopPropagation(); setNewEntry({ ...newEntry, name: e.target.value, error: null }); }}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            onKeyDown={(e) => e.stopPropagation()}
                                            onFocus={(e) => e.target.select()}
                                            placeholder="e.g., First Vision Board"
                                            className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/40 outline-none focus:bg-white/20 pointer-events-auto"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-white/70 text-sm mb-2 block">Date</label>
                                        <input
                                            type="date"
                                            value={newEntry.date}
                                            onChange={(e) => setNewEntry({ ...newEntry, date: e.target.value })}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white outline-none focus:bg-white/20 pointer-events-auto"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-white/70 text-sm mb-2 block">Your Thoughts</label>
                                        <textarea
                                            value={newEntry.content}
                                            onChange={(e) => { e.stopPropagation(); setNewEntry({ ...newEntry, content: e.target.value }); }}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            onKeyDown={(e) => e.stopPropagation()}
                                            rows={8}
                                            placeholder="Write about your experience, feelings, or achievements..."
                                            className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/40 outline-none focus:bg-white/20 resize-none pointer-events-auto"
                                        />
                                    </div>

                                    <div
                                        className="pt-2"
                                        onClick={(e) => e.stopPropagation()}
                                        onPointerDown={(e) => e.stopPropagation()}
                                    >
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                const btn = e.currentTarget;
                                                btn.style.transform = "scale(0.95)";
                                                setTimeout(() => btn.style.transform = "scale(1)", 100);
                                                handleCreateEntry();
                                            }}
                                            onPointerDown={(e) => { e.stopPropagation(); }}
                                            className="w-full py-4 bg-gradient-to-r from-pink-500 to-purple-500 rounded-lg font-bold text-white hover:scale-105 hover:brightness-110 active:scale-95 transition-all shadow-lg cursor-pointer pointer-events-auto"
                                        >
                                            💾 Save Entry
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {selectedEntry && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white/10 rounded-xl p-6 border border-white/20"
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="text-6xl">{selectedEntry.icon}</div>
                                        <div>
                                            <h3 className="text-2xl text-white font-bold">{selectedEntry.name}</h3>
                                            <p className="text-white/60 text-sm">{new Date(selectedEntry.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); if (confirm('Delete this entry?')) deleteEntry(selectedEntry.id); }}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            className="px-4 py-2 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/40 transition-all"
                                        >
                                            Delete
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setSelectedEntry(null); }}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            className="text-white/60 hover:text-white text-2xl px-2"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-white/5 rounded-lg p-6 border border-white/10">
                                    <p className="text-white whitespace-pre-wrap leading-relaxed">
                                        {selectedEntry.content || <span className="text-white/40 italic">No content written</span>}
                                    </p>
                                </div>

                                <div className="mt-4 text-xs text-white/40 text-right">
                                    Created: {new Date(selectedEntry.createdAt).toLocaleString()}
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>
            </Html>
        </group>
    );
};

export default TrophyRoom;
