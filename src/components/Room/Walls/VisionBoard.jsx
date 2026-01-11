/* eslint-disable react/no-unknown-property */
import React, { useState, useRef, useEffect } from 'react';
import { Html } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { getStyledPrompt } from './AestheticPrompts';
import { generateText } from '../../../services/ai';

const VisionBoard = ({ active }) => {
    const [prompt, setPrompt] = useState('');
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [maxZ, setMaxZ] = useState(10);
    const [error, setError] = useState(null);
    const fileInputRef = useRef(null);

    // Load from local storage on mount
    useEffect(() => {
        const saved = localStorage.getItem('aura-vision-board');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                setImages(data.images || []);
                setMaxZ(data.maxZ || 1);
            } catch (e) { console.error("Failed to load vision board", e); }
        }
    }, []);

    // Save to local storage whenever images change
    useEffect(() => {
        const data = { images, maxZ };
        localStorage.setItem('aura-vision-board', JSON.stringify(data));
    }, [images, maxZ]);

    // --- Reset Logic ---
    const handleReset = () => {
        if (confirm("Are you sure you want to clear your entire Vision Board? This cannot be undone.")) {
            setImages([]);
            setPrompt('');
            setMaxZ(1);
            localStorage.removeItem('aura-vision-board');
        }
    };

    // --- AI Generation Logic ---
    const handleGenerate = async () => {
        if (!prompt) return;
        setLoading(true);
        setError(null);

        try {
            console.log("🎨 Starting generation for:", prompt);

            // Step 1: Use OpenRouter AI to expand prompt
            let keywords = [prompt];
            try {
                const systemPrompt = `Extract 3 distinct visual subjects/metaphors for the mood "${prompt}". Return ONLY comma-separated words. Example: "neon rain, cybernetic flower, glass city"`;
                const text = await generateText(prompt, systemPrompt);

                console.log("✅ AI Response:", text);
                if (text) keywords = text.split(',').map(k => k.trim());
            } catch (e) {
                console.warn("⚠️ AI failed, using fallback:", e.message);
            }

            // Step 2: Generate images using Backend (OpenRouter)
            const newImages = [];
            for (let i = 0; i < Math.min(keywords.length, 3); i++) {
                const k = keywords[i];
                const styledPrompt = getStyledPrompt(k);

                try {
                    console.log(`🖼️ Generating image ${i + 1} via Backend:`, styledPrompt);

                    const response = await fetch('http://localhost:5000/generate-image', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ prompt: styledPrompt })
                    });

                    if (!response.ok) {
                        const errData = await response.json();
                        throw new Error(errData.error || `Backend error: ${response.status}`);
                    }

                    const data = await response.json();

                    if (data.success && data.image) {
                        newImages.push({
                            id: Date.now() + i,
                            src: data.image,
                            rotation: Math.random() * 20 - 10,
                            x: Math.random() * 20 - 10 + (i * 20),
                            y: Math.random() * 20,
                            scale: 1,
                            z: 5 + i
                        });
                        console.log(`✅ Image ${i + 1} from Backend Success!`);
                    } else {
                        throw new Error("No image data received from backend");
                    }

                } catch (err) {
                    console.error(`❌ Image ${i + 1} failed:`, err.message);
                    if (err.message.includes('Failed to fetch')) {
                        setError("Backend server not running! Start it with: cd backend && python server.py");
                    } else {
                        setError(`Generation error: ${err.message}`);
                    }
                }
            }

            if (newImages.length > 0) {
                setImages(prev => [...prev, ...newImages]);
                setMaxZ(z => z + newImages.length);
                console.log(`🎉 Successfully added ${newImages.length} images`);
            } else {
                // Only set generic error if a specific underlying error wasn't already caught
                setError(prev => prev || "No images were generated via OpenRouter. (Try a different prompt)");
            }

        } catch (error) {
            console.error("💥 Generation Error:", error);
            setError(`Generation failed: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    // --- File Upload Logic ---
    const handleUploadClick = () => fileInputRef.current?.click();

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const objectURL = URL.createObjectURL(file);
        setImages(prev => [...prev, {
            id: Date.now(),
            src: objectURL,
            rotation: 0,
            x: 0, y: 0,
            scale: 1,
            z: maxZ + 1
        }]);
        setMaxZ(z => z + 1);
        console.log("📤 Image uploaded:", file.name);
    };

    // --- Image Manipulation ---
    const bringToFront = (id) => {
        setImages(prev => prev.map(img =>
            img.id === id ? { ...img, z: maxZ + 1 } : img
        ));
        setMaxZ(z => z + 1);
    };

    const deleteImage = (id) => {
        setImages(prev => prev.filter(img => img.id !== id));
    };

    const updateScale = (id, delta) => {
        setImages(prev => prev.map(img =>
            img.id === id ? { ...img, scale: Math.max(0.5, Math.min(2, img.scale + delta)) } : img
        ));
    };

    return (
        <group>
            <Html transform position={[0, 0, 0.1]} scale={0.5} style={{ opacity: active ? 1 : 0.8, pointerEvents: active ? 'auto' : 'none', transition: 'opacity 0.5s' }}>
                <div className="w-[1000px] h-[750px] bg-black/40 backdrop-blur-xl rounded-[3rem] border border-white/20 p-10 flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden">

                    {/* Header & Controls */}
                    <div className="flex justify-between items-end mb-6 z-40 pointer-events-auto">
                        <div>
                            <h2 className="text-5xl text-white font-serif italic drop-shadow-lg">Vision Board</h2>
                            <p className="text-white/60 text-lg mt-2 font-mono">Nano Banana Pro <span className="text-[#ccff00]">V2</span></p>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={(e) => { e.stopPropagation(); handleReset(); }}
                                className="w-14 h-14 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center text-xl hover:bg-red-500/40 transition-all text-white"
                                title="Clear Board"
                            >
                                🗑️
                            </button>
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                            <button
                                onClick={handleUploadClick} onPointerDown={e => e.stopPropagation()}
                                className="w-14 h-14 rounded-full bg-white/10 border border-white/30 flex items-center justify-center text-2xl hover:bg-white/20 transition-all text-white"
                                title="Upload Image"
                            >
                                📂
                            </button>
                            <div className="w-14 h-14 rounded-full bg-[#ccff00] flex items-center justify-center text-3xl animate-pulse">
                                🍌
                            </div>
                        </div>
                    </div>

                    {/* Error Banner */}
                    {error && (
                        <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-xs flex items-center gap-2 z-40">
                            <span>⚠️</span>
                            <span>{error}</span>
                            <button onClick={() => setError(null)} className="ml-auto text-white">✕</button>
                        </div>
                    )}

                    {/* Input Area */}
                    <div className="relative mb-6 z-40"
                        onPointerDown={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                        onKeyUp={(e) => e.stopPropagation()}
                    >
                        <input
                            type="text"
                            value={prompt}
                            autoFocus
                            onChange={(e) => setPrompt(e.target.value)}
                            onKeyDown={(e) => {
                                e.stopPropagation();
                                if (e.key === 'Enter') handleGenerate();
                            }}
                            onFocus={(e) => e.target.select()}
                            placeholder="Describe your dream or upload a photo..."
                            className="w-full bg-white/10 border border-white/30 rounded-full px-8 py-5 text-xl text-white placeholder-white/40 outline-none focus:bg-white/20 focus:border-[#ccff00] transition-all shadow-inner"
                        />
                        <button
                            onClick={handleGenerate}
                            className="absolute right-2 top-2 bottom-2 px-8 bg-[#ccff00] hover:bg-[#b3e600] text-black font-bold rounded-full transition-transform active:scale-95 uppercase tracking-widest disabled:opacity-50"
                            disabled={loading}
                            onPointerDown={(e) => e.stopPropagation()}
                        >
                            {loading ? 'Thinking...' : 'Create'}
                        </button>
                    </div>

                    {/* Canvas Area */}
                    <div className="flex-1 relative w-full h-full rounded-2xl border-2 border-white/5 bg-black/20 overflow-hidden">

                        {/* Empty State */}
                        {images.length === 0 && !loading && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-white/20 pointer-events-none">
                                <span className="text-4xl mb-2">✨</span>
                                <span className="text-xl font-serif italic">Create your future here.</span>
                            </div>
                        )}

                        <AnimatePresence>
                            {images.map((img) => (
                                <motion.div
                                    key={img.id}
                                    layoutId={img.id}
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 1, scale: img.scale, zIndex: img.z }}
                                    exit={{ opacity: 0, scale: 0 }}
                                    className="absolute cursor-move group"
                                    style={{
                                        left: '50%', top: '40%',
                                        x: img.x, y: img.y,
                                        rotate: img.rotation,
                                        width: 250,
                                        pointerEvents: 'auto'
                                    }}
                                    onPointerDown={(e) => { e.stopPropagation(); bringToFront(img.id); }}
                                    drag
                                    dragConstraints={{ left: -400, right: 400, top: -300, bottom: 300 }}
                                >
                                    <div className="relative bg-white p-2 shadow-2xl rounded-sm transform transition-transform group-hover:scale-[1.02]">
                                        <img src={img.src} alt="vision" className="w-full h-auto pointer-events-none" />

                                        <div className="absolute -top-3 -right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                                            <button
                                                onClick={(e) => { e.stopPropagation(); deleteImage(img.id); }}
                                                className="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600 font-bold"
                                            >
                                                ✕
                                            </button>
                                        </div>

                                        <div className="absolute -bottom-3 -right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <div className="flex gap-1 bg-black/50 backdrop-blur-md rounded-full px-2 py-1">
                                                <button onClick={(e) => { e.stopPropagation(); updateScale(img.id, -0.1); }} className="text-white px-2">-</button>
                                                <button onClick={(e) => { e.stopPropagation(); updateScale(img.id, 0.1); }} className="text-white px-2">+</button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {/* Loading Indicator */}
                        {loading && (
                            <div className="absolute bottom-4 right-4 flex gap-2 bg-black/50 px-4 py-2 rounded-full backdrop-blur-sm">
                                <span className="text-white text-sm animate-pulse">Dreaming...</span>
                            </div>
                        )}

                    </div>
                </div>
            </Html>
        </group>
    );
};

export default VisionBoard;
