import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const AuraOSBar = ({ onOpenApp, setBackground }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [activeModal, setActiveModal] = useState(null);

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

    const handleModal = (name) => {
        setActiveModal(name);
        setIsMenuOpen(false);
    };

    const closeModal = () => setActiveModal(null);

    return (
        <>
            {/* Top Toolbar */}
            <div className="absolute top-0 left-0 w-full h-12 bg-white/40 backdrop-blur-md border-b border-white/50 flex items-center px-4 justify-between z-50 shadow-glass">
                <div className="flex items-center gap-4">
                    {/* Start Button */}
                    <button
                        onClick={toggleMenu}
                        className="flex items-center gap-2 px-4 py-1.5 bg-gradient-to-b from-[#e6ffe6] to-[#b3ffb3] rounded-md border border-[#80ff80] shadow hover:brightness-105 active:scale-95 transition-all"
                    >
                        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-lime-300 to-green-500 border border-white shadow-inner" />
                        <span className="font-sans font-bold text-green-900 drop-shadow-sm italic">Start</span>
                    </button>

                    {/* Quick Launch Icons */}
                    <div className="flex gap-2">
                        <button onClick={() => onOpenApp('paint')} className="p-1.5 rounded hover:bg-white/30 transition-colors" title="Paint Browser">
                            🎨
                        </button>
                        <button onClick={() => onOpenApp('notes')} className="p-1.5 rounded hover:bg-white/30 transition-colors" title="Sticky Notes">
                            📝
                        </button>
                    </div>
                </div>

                <div className="text-white font-bold drop-shadow-md tracking-wider">
                    AURA OS <span className="text-xs font-normal opacity-75">v1.0 Utopia Edition</span>
                </div>

                <div className="flex items-center gap-4">
                    <div className="px-3 py-1 bg-black/20 rounded-full text-white text-xs font-mono">
                        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                </div>
            </div>

            {/* Start Menu */}
            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="absolute top-14 left-4 w-64 bg-white/80 backdrop-blur-xl rounded-lg border border-white shadow-2xl z-50 overflow-hidden"
                    >
                        <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-bold px-4 py-3 flex items-center gap-2">
                            <img src="/vite.svg" className="w-6 h-6 invert" />
                            <span>User</span>
                        </div>
                        <div className="p-2 space-y-1">
                            <MenuOption onClick={() => handleModal('manifesto')} icon="🌟" label="Manifesto" />
                            <MenuOption onClick={() => handleModal('agents')} icon="🤖" label="Our Agents" />
                            <MenuOption onClick={() => handleModal('utopia')} icon="🏙️" label="About Utopia" />
                            <MenuOption onClick={() => handleModal('wallpapers')} icon="🖼️" label="Wallpapers" />
                            <div className="h-px bg-gray-300 my-2" />
                            <MenuOption onClick={() => window.location.reload()} icon="🔄" label="Restart System" />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Info Modals */}
            <AnimatePresence>
                {activeModal && (
                    <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/20 backdrop-blur-sm" onClick={closeModal}>
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="w-[500px] max-h-[80vh] bg-white rounded-xl shadow-2xl border border-white/50 overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <WindowHeader title={activeModal.toUpperCase()} onClose={closeModal} />
                            <div className="p-6 overflow-y-auto max-h-[60vh] bg-[#f0f9ff]">
                                <ModalContent type={activeModal} setBackground={setBackground} />
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};

const MenuOption = ({ onClick, icon, label }) => (
    <button
        onClick={onClick}
        className="w-full text-left px-3 py-2 hover:bg-blue-100 rounded flex items-center gap-3 text-gray-700 transition-colors font-medium text-sm"
    >
        <span>{icon}</span> {label}
    </button>
);

const WindowHeader = ({ title, onClose }) => (
    <div className="h-8 bg-gradient-to-r from-blue-600 to-blue-400 flex items-center justify-between px-3 text-white shadow-md">
        <span className="font-bold text-xs tracking-wider">{title}</span>
        <div className="flex gap-1.5">
            <button onClick={onClose} className="w-4 h-4 bg-red-400 rounded-full hover:bg-red-500 border border-white/30 transition-colors shadow-inner" />
        </div>
    </div>
);

const ModalContent = ({ type, setBackground }) => {
    switch (type) {
        case 'manifesto':
            return (
                <div className="prose prose-sm text-gray-700">
                    <h3 className="text-blue-600">The Aura Philosophy</h3>
                    <p>
                        We believe in a digital future that isn't sterile or corporate. Aura is an attempt to reclaim the optimism of the early 2000s web—a time of customization, expression, and digital utopias.
                    </p>
                    <p>
                        Our mission is to build an Augmented Reality Assistant that empowers individuality rather than suppressing it.
                    </p>
                </div>
            );
        case 'agents':
            return (
                <div className="space-y-4">
                    <p className="text-gray-600 text-sm italic border-l-4 border-blue-400 pl-3">
                        Historically, assistants have enforced misogynistic stereotypes. Aura Agents are AI guides, similar to the companions in shows like Winx Club or Barbie.
                    </p>
                    <AgentCard name="Pearl" role="The Nurturer" color="bg-yellow-100" desc="Warm, oceanic, and protective. Focused on growth and peace." />
                    <AgentCard name="Nova" role="The Guardian" color="bg-blue-100" desc="Intense, stellar, and direct. Focused on action and truth." />
                    <AgentCard name="Luna" role="The Mystic" color="bg-purple-100" desc="Subtle, reflective, and deep. Focused on insight and dreams." />
                </div>
            );
        case 'utopia':
            return (
                <div className="prose prose-sm text-gray-700">
                    <h3>Living in Frutiger Aero</h3>
                    <p>
                        This environment is a tribute to the "Frutiger Aero" aesthetic—glossy textures, skeuomorphism, humanism, and nature merged with technology.
                    </p>
                    <p>
                        It represents a hope for a clean, bright, and harmonious technological future.
                    </p>
                </div>
            );
        case 'wallpapers':
            return (
                <div className="grid grid-cols-2 gap-4">
                    <WallpaperBtn name="Utopia City" img="/assets/utopia_bg.png" onClick={() => setBackground('utopia_bg.png')} />
                    <WallpaperBtn name="Sunflowers" img="/assets/bg_nature_1.jpg" onClick={() => setBackground('bg_nature_1.jpg')} />
                    <WallpaperBtn name="Ladybug" img="/assets/bg_nature_2.jpg" onClick={() => setBackground('bg_nature_2.jpg')} />
                    <WallpaperBtn name="Dandelions" img="/assets/bg_nature_3.jpg" onClick={() => setBackground('bg_nature_3.jpg')} />
                </div>
            );
        default: return null;
    }
};

const WallpaperBtn = ({ name, img, onClick }) => (
    <button onClick={onClick} className="group relative aspect-video rounded-lg overflow-hidden border-2 border-transparent hover:border-blue-500 transition-all shadow-sm hover:shadow-lg">
        <img src={img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
        <div className="absolute inset-x-0 bottom-0 bg-black/60 text-white text-xs font-bold p-1 text-center backdrop-blur-sm">
            {name}
        </div>
    </button>
);

const AgentCard = ({ name, role, color, desc }) => (
    <div className={`p-3 rounded-lg border border-black/5 ${color} flex items-center gap-3`}>
        <div className="font-bold text-gray-800 w-16">{name}</div>
        <div className="flex-1">
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">{role}</div>
            <div className="text-sm text-gray-700">{desc}</div>
        </div>
    </div>
);

export default AuraOSBar;
