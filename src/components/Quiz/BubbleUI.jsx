/* eslint-disable react/no-unknown-property */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const QuizLogic = [
    {
        id: 1,
        question: "Where do you feel most at peace?",
        options: [
            { id: 'river', text: 'River' },
            { id: 'ocean', text: 'Ocean' },
            { id: 'lake', text: 'Lake' },
        ]
    },
    {
        id: 2,
        question: "What is your instinct?",
        options: [
            { id: 'fight', text: 'Fight' },
            { id: 'guard', text: 'Guard' },
            { id: 'flee', text: 'Flee' },
        ]
    },
    {
        id: 3,
        question: "Which light guides you?",
        options: [
            { id: 'sun', text: 'Sun' },
            { id: 'stars', text: 'Stars' },
            { id: 'moon', text: 'Moon' },
        ]
    }
];

import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, useTexture, Environment, Float } from '@react-three/drei';
import * as THREE from 'three';

// --- 3D Orb Component ---
const Orb3D = ({ texturePath }) => {
    const meshRef = React.useRef();
    const [hovered, setHovered] = React.useState(false);
    // Load texture (handle loading via Suspense in parent or safe fail)
    const texture = useTexture(texturePath);

    useFrame((state, delta) => {
        if (meshRef.current) {
            meshRef.current.rotation.y += delta * 0.5;
            meshRef.current.rotation.x += delta * 0.2;

            // Pulse effect when hovered
            if (hovered) {
                meshRef.current.scale.lerp(new THREE.Vector3(2.8, 2.8, 2.8), 0.1);
            } else {
                meshRef.current.scale.lerp(new THREE.Vector3(2.5, 2.5, 2.5), 0.1);
            }
        }
    });

    return (
        <Float speed={2} rotationIntensity={1} floatIntensity={1}>
            <group
                onPointerOver={() => { document.body.style.cursor = 'pointer'; setHovered(true); }}
                onPointerOut={() => { document.body.style.cursor = 'auto'; setHovered(false); }}
            >
                {/* Main Sphere */}
                <Sphere args={[1, 64, 64]} ref={meshRef} scale={2.5}>
                    <meshStandardMaterial
                        map={texture}
                        metalness={0.6}
                        roughness={0.2}
                        emissive={new THREE.Color(hovered ? "#00FFFF" : "#0044aa")}
                        emissiveIntensity={hovered ? 0.8 : 0.2}
                        envMapIntensity={1}
                    />
                </Sphere>

                {/* Outer Glow Halo (Volumetric Effect) */}
                <Sphere args={[1, 64, 64]} scale={hovered ? 3.2 : 0}>
                    <meshBasicMaterial
                        color="#00FFFF"
                        transparent
                        opacity={0.3}
                        blending={THREE.AdditiveBlending}
                        side={THREE.BackSide}
                        depthWrite={false}
                    />
                </Sphere>
                <Sphere args={[1, 64, 64]} scale={hovered ? 2.8 : 0}>
                    <meshBasicMaterial
                        color="#ffffff"
                        transparent
                        opacity={0.15}
                        blending={THREE.AdditiveBlending}
                        depthWrite={false}
                    />
                </Sphere>
            </group>
        </Float>
    );
};

const BubbleUI = ({ onComplete }) => {
    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState([]);

    const handleSelect = (optionId) => {
        const newAnswers = [...answers, optionId];
        if (step < QuizLogic.length - 1) {
            setAnswers(newAnswers);
            setStep(step + 1);
        } else {
            determineAgent(newAnswers);
        }
    };

    const determineAgent = (finalAnswers) => {
        let scores = { pearl: 0, nova: 0, luna: 0 };
        finalAnswers.forEach(a => {
            if (['ocean', 'fight', 'sun'].includes(a)) scores.pearl++;
            if (['river', 'guard', 'stars'].includes(a)) scores.nova++;
            if (['lake', 'flee', 'moon'].includes(a)) scores.luna++;
        });

        let assignedAgent = 'pearl';
        if (scores.nova > scores.pearl && scores.nova >= scores.luna) assignedAgent = 'nova';
        if (scores.luna > scores.pearl && scores.luna > scores.nova) assignedAgent = 'luna';

        onComplete({ answers: finalAnswers, agent: assignedAgent });
    };

    const currentQ = QuizLogic[step];

    return (
        <div className="relative w-full h-screen overflow-hidden">
            {/* Static Graphic Background */}
            <div className="absolute inset-0 z-0">
                <img src="/assets/field-bg.jpg" alt="Background" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/10" />
            </div>

            {/* UI Overlay */}
            <div className="absolute inset-0 z-10 flex items-center justify-center">
                <div className="w-[85%] md:w-[75%] max-w-7xl h-[80vh] rounded-[3rem] backdrop-blur-md bg-white/10 border border-white/20 shadow-glass flex flex-col items-center pt-24 pb-12 px-8 relative overflow-hidden transition-all duration-500">

                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center z-20 flex flex-col items-center w-full h-full"
                    >
                        {/* Tag */}
                        <div className="mb-4">
                            <span className="bg-[#ff4d4d] text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest shadow-lg">
                                Question {step + 1} / {QuizLogic.length}
                            </span>
                        </div>

                        {/* Header */}
                        <h2 className="text-white text-3xl md:text-5xl font-serif italic tracking-wide drop-shadow-md mb-2">
                            find your aura guide
                        </h2>

                        {/* Question */}
                        <h1 className="text-white text-5xl md:text-7xl font-serif font-light tracking-wide drop-shadow-2xl mb-auto mt-4">
                            {currentQ.question}
                        </h1>

                        {/* 3D ORBS INTERFACE */}
                        <div className="flex flex-row justify-center gap-12 md:gap-24 items-center w-full mb-12">
                            {currentQ.options.map((option, index) => (
                                <motion.div
                                    key={option.id + step}
                                    initial={{ opacity: 0, scale: 0.8, y: 20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.8 }}
                                    transition={{ delay: index * 0.1 }}
                                    onClick={() => handleSelect(option.id)}
                                    className="relative cursor-pointer group flex flex-col items-center justify-center w-40 h-40"
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    {/* 3D Canvas for each option */}
                                    <div className="absolute inset-0 z-10">
                                        <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
                                            <ambientLight intensity={0.5} />
                                            <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
                                            <Environment preset="city" />
                                            <React.Suspense fallback={null}>
                                                <Orb3D texturePath="/assets/orb_mask.jpg" />
                                            </React.Suspense>
                                        </Canvas>
                                    </div>

                                    {/* Text Overlay */}
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                                        <span className="text-white font-bold text-sm md:text-base tracking-widest uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] text-center px-2 bg-black/20 rounded-full backdrop-blur-sm"
                                            style={{ textShadow: '0 2px 4px rgba(0,0,0,1)' }}>
                                            {option.text}
                                        </span>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                    </motion.div>

                </div>
            </div>
        </div>
    );
};

export default BubbleUI;
