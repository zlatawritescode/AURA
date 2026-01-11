/* eslint-disable react/no-unknown-property */
import React, { useState, useRef, useEffect } from 'react';
import { Html } from '@react-three/drei';
import { useMusic } from '../../../context/MusicContext';

const FONTS = [
    { name: 'Comic Sans MS', value: '"Comic Sans MS", cursive' },
    { name: 'Papyrus', value: 'Papyrus, fantasy' },
    { name: 'Impact', value: 'Impact, fantasy' },
    { name: 'Arial Black', value: '"Arial Black", sans-serif' },
    { name: 'Courier New', value: '"Courier New", monospace' },
];

const PATTERNS = [
    { name: 'None', value: 'none' },
    { name: 'Dots', value: 'radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px)', size: '20px 20px' },
    { name: 'Grid', value: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', size: '20px 20px' },
    { name: 'Stripes', value: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.1) 10px, rgba(255,255,255,0.1) 20px)', size: 'auto' },
    { name: 'Stars', value: 'radial-gradient(circle, white 1px, transparent 1px)', size: '50px 50px' },
];

const STICKERS = ['✨', '💫', '🌟', '⭐', '💖', '💕', '🦋', '🌈', '☁️', '🎀', '🎵', '🎶', '💎', '👑', '🌸', '🌺'];

const IdentityHub = ({ active, agent }) => {
    const { musicFile, trackName, isPlaying, volume, setVolume, loadMusic, togglePlay } = useMusic();

    const [profileImage, setProfileImage] = useState(null);
    const [displayName, setDisplayName] = useState('Guest');
    const [bio, setBio] = useState('Living my best aura life ✨');
    const [autoPlay, setAutoPlay] = useState(false);
    const [bgColor, setBgColor] = useState('#1a0033');
    const [textColor, setTextColor] = useState('#ffffff');
    const [accentColor, setAccentColor] = useState('#ff00ff');
    const [selectedFont, setSelectedFont] = useState(FONTS[0].value);
    const [glitterCursor, setGlitterCursor] = useState(false);
    const [sparkles, setSparkles] = useState(true);
    const [selectedPattern, setSelectedPattern] = useState(PATTERNS[0]);
    const [stickers, setStickers] = useState([]);
    const [activeTab, setActiveTab] = useState('profile');

    const imageInputRef = useRef(null);
    const musicInputRef = useRef(null);

    useEffect(() => {
        const saved = localStorage.getItem('aura-identity');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                setDisplayName(data.displayName || 'Guest');
                setBio(data.bio || '');
                setProfileImage(data.profileImage || null);
                setBgColor(data.bgColor || '#1a0033');
                setTextColor(data.textColor || '#ffffff');
                setAccentColor(data.accentColor || '#ff00ff');
                setSelectedFont(data.selectedFont || FONTS[0].value);
                setAutoPlay(data.autoPlay || false);
                setGlitterCursor(data.glitterCursor || false);
                setSparkles(data.sparkles !== false);
                setSelectedPattern(data.selectedPattern || PATTERNS[0]);
                setStickers(data.stickers || []);
            } catch (e) { console.error('Load error:', e); }
        }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            const data = { displayName, bio, profileImage, bgColor, textColor, accentColor, selectedFont, autoPlay, glitterCursor, sparkles, selectedPattern, stickers };
            localStorage.setItem('aura-identity', JSON.stringify(data));
        }, 1000);
        return () => clearTimeout(timer);
    }, [displayName, bio, profileImage, bgColor, textColor, accentColor, selectedFont, autoPlay, glitterCursor, sparkles, selectedPattern, stickers]);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setProfileImage(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleMusicUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const name = file.name.replace(/\.(mp3|mpeg)$/i, '');
            loadMusic(file, name);
        }
    };

    const addSticker = (emoji) => {
        setStickers([...stickers, {
            id: Date.now(),
            emoji,
            x: Math.random() * 80 + 10,
            y: Math.random() * 80 + 10,
            rotation: Math.random() * 40 - 20
        }]);
    };

    const removeSticker = (id) => {
        setStickers(stickers.filter(s => s.id !== id));
    };

    const handleReset = () => {
        if (confirm("Reset everything to default? This will clear your profile, music, and theme.")) {
            setDisplayName('Guest');
            setBio('Living my best aura life ✨');
            setProfileImage(null);
            setBgColor('#1a0033');
            setTextColor('#ffffff');
            setAccentColor('#ff00ff');
            setSelectedFont(FONTS[0].value);
            setAutoPlay(false);
            setGlitterCursor(false);
            setSparkles(true);
            setSelectedPattern(PATTERNS[0]);
            setStickers([]);
            localStorage.removeItem('aura-identity');

            // Optional: You might want to unset global music too, but keeping it playing is usually nicer UX
            // setMusicFile(null); 
        }
    };

    const getBackgroundStyle = () => {
        if (selectedPattern.value === 'none') {
            return { backgroundColor: `${bgColor}cc` };
        }
        return {
            backgroundColor: `${bgColor}cc`,
            backgroundImage: selectedPattern.value,
            backgroundSize: selectedPattern.size
        };
    };

    return (
        <group>
            <Html transform position={[0, 0, 0.1]} scale={0.5} style={{ opacity: active ? 1 : 0.8, pointerEvents: active ? 'auto' : 'none' }}>
                <div
                    className="w-[900px] h-[700px] backdrop-blur-xl rounded-[2rem] border-2 shadow-2xl overflow-hidden pointer-events-auto relative"
                    style={{
                        ...getBackgroundStyle(),
                        borderColor: accentColor,
                        fontFamily: selectedFont,
                        color: textColor,
                        cursor: glitterCursor ? 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'20\' height=\'20\'%3E%3Ctext y=\'15\' font-size=\'16\'%3E✨%3C/text%3E%3C/svg%3E"), auto' : 'default'
                    }}
                    onPointerDown={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                >
                    {/* Stickers Layer */}
                    {stickers.map(sticker => (
                        <div
                            key={sticker.id}
                            className="absolute text-4xl cursor-move group z-50"
                            style={{
                                left: `${sticker.x}%`,
                                top: `${sticker.y}%`,
                                transform: `rotate(${sticker.rotation}deg)`
                            }}
                            onPointerDown={(e) => e.stopPropagation()}
                        >
                            {sticker.emoji}
                            <button
                                onClick={(e) => { e.stopPropagation(); removeSticker(sticker.id); }}
                                className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                ✕
                            </button>
                        </div>
                    ))}

                    <div className="p-6 border-b-2" style={{ borderColor: accentColor, background: `linear-gradient(135deg, ${accentColor}44, ${bgColor}88)` }}>
                        <div className="flex justify-between items-center">
                            <div>
                                <h2 className="text-4xl font-bold drop-shadow-lg">Identity Hub</h2>
                                <div className="flex gap-3 items-center mt-1">
                                    <p className="text-sm opacity-70">Personal Brand • Agent: {agent || 'Unknown'}</p>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleReset(); }}
                                        className="text-[10px] uppercase tracking-wider opacity-50 hover:opacity-100 hover:text-red-300 border border-white/20 px-2 rounded cursor-pointer"
                                    >
                                        Reset to Default
                                    </button>
                                </div>
                            </div>
                            {sparkles && <div className="text-4xl animate-pulse">✨</div>}
                        </div>
                    </div>

                    <div className="flex border-b-2" style={{ borderColor: `${accentColor}44` }}>
                        {['profile', 'music', 'theme', 'decor'].map(tab => (
                            <button
                                key={tab}
                                onClick={(e) => { e.stopPropagation(); setActiveTab(tab); }}
                                onPointerDown={(e) => e.stopPropagation()}
                                className="flex-1 py-3 px-6 font-bold uppercase text-sm transition-all hover:opacity-80 cursor-pointer"
                                style={{
                                    backgroundColor: activeTab === tab ? `${accentColor}33` : 'transparent',
                                    borderBottom: activeTab === tab ? `3px solid ${accentColor}` : 'none'
                                }}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <div className="p-8 h-[480px] overflow-y-auto" onPointerDown={(e) => e.stopPropagation()}>
                        {activeTab === 'profile' && (
                            <div className="grid grid-cols-3 gap-8">
                                <div className="col-span-1">
                                    <div
                                        className="aspect-square border-4 rounded-xl overflow-hidden cursor-pointer hover:scale-105 transition-transform relative group"
                                        style={{ borderColor: accentColor }}
                                        onClick={(e) => { e.stopPropagation(); imageInputRef.current?.click(); }}
                                        onPointerDown={(e) => e.stopPropagation()}
                                    >
                                        {profileImage ? (
                                            <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-900 to-pink-900">
                                                <span className="text-6xl">📸</span>
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <span className="text-sm font-bold">CLICK TO CHANGE</span>
                                        </div>
                                    </div>
                                    <input type="file" ref={imageInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                                </div>

                                <div className="col-span-2 space-y-6">
                                    <div>
                                        <label className="text-xs font-bold uppercase opacity-70 mb-2 block">Display Name</label>
                                        <input
                                            value={displayName}
                                            onChange={(e) => setDisplayName(e.target.value)}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            onKeyDown={(e) => e.stopPropagation()}
                                            className="w-full bg-white/10 border-2 rounded-lg px-4 py-3 text-2xl font-bold outline-none focus:bg-white/20 transition-all"
                                            style={{ borderColor: `${accentColor}66` }}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold uppercase opacity-70 mb-2 block">Bio / Status</label>
                                        <textarea
                                            value={bio}
                                            onChange={(e) => setBio(e.target.value)}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            onKeyDown={(e) => e.stopPropagation()}
                                            rows={4}
                                            className="w-full bg-white/10 border-2 rounded-lg px-4 py-3 outline-none focus:bg-white/20 transition-all resize-none"
                                            style={{ borderColor: `${accentColor}66` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'music' && (
                            <div className="space-y-6">
                                <div className="bg-white/5 border-2 rounded-xl p-6" style={{ borderColor: `${accentColor}44` }}>
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="text-4xl animate-pulse">🎵</div>
                                        <div className="flex-1">
                                            <div className="text-sm opacity-70">Now Playing</div>
                                            <div className="text-xl font-bold truncate">{trackName}</div>
                                        </div>
                                    </div>

                                    <div className="flex gap-4 items-center mb-4">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); togglePlay(); }}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            disabled={!musicFile}
                                            className="w-16 h-16 rounded-full flex flex-col items-center justify-center font-bold transition-all disabled:opacity-30 hover:scale-110 cursor-pointer shadow-xl"
                                            style={{
                                                backgroundColor: accentColor,
                                                boxShadow: `0 0 20px ${accentColor}88`
                                            }}
                                        >
                                            <span className="text-3xl">{isPlaying ? '⏸' : '▶'}</span>
                                            <span className="text-[8px] mt-0.5">{isPlaying ? 'PAUSE' : 'PLAY'}</span>
                                        </button>
                                        <div className="flex-1">
                                            <label className="text-xs opacity-70 mb-1 block">Volume: {Math.round(volume * 100)}%</label>
                                            <input
                                                type="range"
                                                min="0"
                                                max="1"
                                                step="0.01"
                                                value={volume}
                                                onChange={(e) => setVolume(parseFloat(e.target.value))}
                                                onPointerDown={(e) => e.stopPropagation()}
                                                className="w-full cursor-pointer"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        onClick={(e) => { e.stopPropagation(); musicInputRef.current?.click(); }}
                                        onPointerDown={(e) => e.stopPropagation()}
                                        className="w-full py-4 rounded-lg font-bold transition-all hover:scale-105 cursor-pointer shadow-lg"
                                        style={{ backgroundColor: accentColor }}
                                    >
                                        📂 UPLOAD MP3
                                    </button>
                                    <input type="file" ref={musicInputRef} onChange={handleMusicUpload} accept="audio/mp3,audio/mpeg" className="hidden" />
                                </div>

                                <div className="bg-white/5 p-4 rounded-lg text-sm opacity-70">
                                    💡 Music will keep playing as you navigate the site!
                                </div>
                            </div>
                        )}

                        {activeTab === 'theme' && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-3 gap-4">
                                    {[
                                        { label: 'Background', value: bgColor, setter: setBgColor },
                                        { label: 'Text', value: textColor, setter: setTextColor },
                                        { label: 'Accent', value: accentColor, setter: setAccentColor }
                                    ].map(({ label, value, setter }) => (
                                        <div key={label}>
                                            <label className="text-xs font-bold uppercase opacity-70 mb-2 block">{label}</label>
                                            <input
                                                type="color"
                                                value={value}
                                                onChange={(e) => setter(e.target.value)}
                                                onPointerDown={(e) => e.stopPropagation()}
                                                className="w-full h-14 rounded-lg cursor-pointer border-2"
                                                style={{ borderColor: accentColor }}
                                            />
                                        </div>
                                    ))}
                                </div>

                                <div>
                                    <label className="text-xs font-bold uppercase opacity-70 mb-2 block">Font Style</label>
                                    <select
                                        value={selectedFont}
                                        onChange={(e) => setSelectedFont(e.target.value)}
                                        onPointerDown={(e) => e.stopPropagation()}
                                        className="w-full bg-white/10 border-2 rounded-lg px-4 py-3 outline-none cursor-pointer hover:bg-white/20 transition-all text-lg"
                                        style={{ borderColor: `${accentColor}66`, fontFamily: selectedFont }}
                                    >
                                        {FONTS.map(font => (
                                            <option key={font.value} value={font.value} style={{ fontFamily: font.value, background: bgColor, color: textColor }}>
                                                {font.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="text-xs font-bold uppercase opacity-70 mb-2 block">Background Pattern</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {PATTERNS.map(pattern => (
                                            <button
                                                key={pattern.name}
                                                onClick={(e) => { e.stopPropagation(); setSelectedPattern(pattern); }}
                                                onPointerDown={(e) => e.stopPropagation()}
                                                className="p-4 rounded-lg border-2 transition-all hover:scale-105 cursor-pointer"
                                                style={{
                                                    backgroundColor: bgColor,
                                                    backgroundImage: pattern.value,
                                                    backgroundSize: pattern.size,
                                                    borderColor: selectedPattern.name === pattern.name ? accentColor : 'transparent'
                                                }}
                                            >
                                                <span className="text-xs font-bold">{pattern.name}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    {[
                                        { label: '✨ Glitter Cursor', value: glitterCursor, setter: setGlitterCursor },
                                        { label: '💫 Sparkle Effects', value: sparkles, setter: setSparkles }
                                    ].map(({ label, value, setter }) => (
                                        <div key={label} className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-all">
                                            <span className="font-bold">{label}</span>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); setter(!value); }}
                                                onPointerDown={(e) => e.stopPropagation()}
                                                className="w-14 h-7 rounded-full transition-all relative cursor-pointer"
                                                style={{ backgroundColor: value ? accentColor : '#444' }}
                                            >
                                                <div className={`w-6 h-6 bg-white rounded-full transition-transform absolute top-0.5 shadow-md ${value ? 'translate-x-7' : 'translate-x-1'}`} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'decor' && (
                            <div className="space-y-6">
                                <div>
                                    <label className="text-xs font-bold uppercase opacity-70 mb-3 block">Add Stickers</label>
                                    <div className="grid grid-cols-8 gap-2">
                                        {STICKERS.map(emoji => (
                                            <button
                                                key={emoji}
                                                onClick={(e) => { e.stopPropagation(); addSticker(emoji); }}
                                                onPointerDown={(e) => e.stopPropagation()}
                                                className="text-3xl p-3 bg-white/5 rounded-lg hover:bg-white/20 hover:scale-110 transition-all cursor-pointer"
                                            >
                                                {emoji}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="bg-white/5 p-4 rounded-lg text-sm opacity-70">
                                    💡 Click stickers to add them to your profile! Hover over placed stickers to remove them.
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="p-4 border-t-2 flex justify-between items-center text-xs opacity-70" style={{ borderColor: `${accentColor}44` }}>
                        <span>💾 Auto-saved</span>
                        <span>Personal Brand • {new Date().getFullYear()}</span>
                    </div>
                </div>
            </Html>
        </group>
    );
};

export default IdentityHub;
