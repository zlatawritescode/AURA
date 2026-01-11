/* eslint-disable react/no-unknown-property */
import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { motion } from 'framer-motion';
import AuraBackground from '../Layout/AuraBackground';

// Error Boundary for internal components
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }
    static getDerivedStateFromError(error) { return { hasError: true }; }
    render() { if (this.state.hasError) return null; return this.props.children; }
}

const GuideReveal = ({ agent, onComplete }) => {
    // Map agent types to quotes/names if needed
    const guides = {
        pearl: { name: "PEARL", quote: "The world is your oyster, shine bright." },
        nova: { name: "NOVA", quote: "Burning with the intensity of a thousand stars." },
        luna: { name: "LUNA", quote: "Mysterious as the dark side of the moon." },
    };

    const currentGuide = guides[agent] || guides.pearl;

    return (
        <div className="relative w-full h-screen overflow-hidden bg-sky-300">
            {/* 3D Background */}
            {/* Static Field Background */}
            <div className="absolute inset-0 z-0">
                <img src="/assets/field-bg.jpg" alt="Background" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/10" />
            </div>

            {/* UI Overlay */}
            <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
                <div className="w-[85%] md:w-[75%] max-w-7xl h-[80vh] rounded-[3rem] backdrop-blur-md bg-white/0 border border-white/10 shadow-glass flex flex-col items-center justify-center p-8 md:p-12 pointer-events-auto relative overflow-hidden transition-all duration-500">

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="flex flex-col items-center justify-center space-y-8 z-20 text-center"
                    >
                        <h2 className="text-white text-4xl md:text-6xl font-serif italic tracking-wide drop-shadow-md">
                            meet your guide
                        </h2>

                        <div className="space-y-2">
                            <p className="text-white/80 text-xl font-serif italic">
                                "{currentGuide.quote}"
                            </p>
                            <h1 className="text-white text-6xl md:text-9xl font-serif font-light tracking-widest uppercase drop-shadow-2xl">
                                {currentGuide.name}
                            </h1>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(204, 255, 0, 0.8)" }}
                            whileTap={{ scale: 0.95 }}
                            onClick={onComplete}
                            className="mt-12 px-10 py-4 bg-[#ccff00] text-black font-sans font-bold text-lg rounded-full shadow-lg transition-all duration-300 tracking-wider lowercase hover:text-[#2ba6ff]"
                        >
                            build your world
                        </motion.button>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default GuideReveal;
