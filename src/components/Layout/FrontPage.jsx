/* eslint-disable react/no-unknown-property */
import React, { useRef, useState, useMemo, Suspense, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import AuraBackground from './AuraBackground';

// --- Error Handling ---
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error("3D Scene Error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return null;
        }
        return this.props.children;
    }
}

// --- Procedural Assets ---

// 1. Glowing Dice (Fixed Geometry)
const GlowingDice = ({ position }) => {
    const meshRef = useRef();
    const [hovered, setHovered] = useState(false);

    useFrame((state, delta) => {
        if (meshRef.current) {
            if (hovered) {
                meshRef.current.rotation.x += delta * 2;
                meshRef.current.rotation.y += delta * 2;
                meshRef.current.scale.setScalar(THREE.MathUtils.lerp(meshRef.current.scale.x, 1.2, 0.1));
            } else {
                meshRef.current.rotation.x += delta * 0.5;
                meshRef.current.rotation.y += delta * 0.5;
                meshRef.current.scale.setScalar(THREE.MathUtils.lerp(meshRef.current.scale.x, 1, 0.1));
            }
            meshRef.current.position.y = position[1] + Math.cos(state.clock.elapsedTime * 0.8) * 0.2;
        }
    });

    const material = useMemo(() => new THREE.MeshPhysicalMaterial({
        color: '#40E0D0', // Turquoise
        emissive: '#00F0FF',
        emissiveIntensity: 0.8,
        transmission: 0.2, // Less transparent to be more visible
        opacity: 0.9,
        metalness: 0.1,
        roughness: 0,
        thickness: 2,
        clearcoat: 1,
    }), []);

    return (
        <group position={position}
            onPointerOver={() => { document.body.style.cursor = 'pointer'; setHovered(true); }}
            onPointerOut={() => { document.body.style.cursor = 'auto'; setHovered(false); }}
        >
            <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
                <mesh ref={meshRef}>
                    <boxGeometry args={[1.5, 1.5, 1.5]} />
                    <primitive object={material} attach="material" />

                    {/* Inner Core */}
                    <mesh scale={[0.8, 0.8, 0.8]}>
                        <boxGeometry args={[1.5, 1.5, 1.5]} />
                        <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.5} />
                    </mesh>

                    {/* Pips */}
                    <mesh position={[0, 0, 0.76]}>
                        <circleGeometry args={[0.15, 32]} />
                        <meshBasicMaterial color="white" />
                    </mesh>
                </mesh>
            </Float>
        </group>
    );
};

// 2. Reactive Cones (Denser and Wider)
const ReactiveCones = () => {
    const meshRef = useRef();
    const count = 1200; // Increased density
    const dummy = useMemo(() => new THREE.Object3D(), []);

    // Generate random positions
    const particles = useMemo(() => {
        const temp = [];
        for (let i = 0; i < count; i++) {
            const x = (Math.random() - 0.5) * 60; // Wider spread X
            const z = (Math.random() - 0.5) * 40 - 10; // Wider spread Z, pushed back a bit
            const y = -3;
            temp.push({ x, y, z, scale: Math.random() * 0.5 + 0.5 });
        }
        return temp;
    }, [count]);

    useFrame((state) => {
        if (!meshRef.current) return;

        particles.forEach((particle, i) => {
            const { x, y, z, scale } = particle;

            // Interaction: Mouse / Pointer
            const mouseX = (state.pointer.x * 25) || 0;
            const mouseY = (state.pointer.y * 15) || 0;

            const dist = Math.sqrt(Math.pow(mouseX - x, 2) + Math.pow(mouseY - z, 2));

            let s = scale;
            let rX = 0;
            let rZ = 0;

            if (dist < 6) {
                s = scale * (dist / 6);
                rX = (z - mouseY) * 0.8;
                rZ = (x - mouseX) * 0.8;
            }

            dummy.position.set(x, y, z);
            dummy.scale.setScalar(s);
            dummy.rotation.set(rX, 0, rZ);
            dummy.updateMatrix();
            meshRef.current.setMatrixAt(i, dummy.matrix);
        });
        meshRef.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <instancedMesh ref={meshRef} args={[null, null, count]}>
            <coneGeometry args={[0.1, 0.6, 8]} />
            <meshStandardMaterial color="#88cc00" roughness={0.3} metalness={0.1} />
        </instancedMesh>
    );
};

// 3. Butterfly
const Butterfly = ({ position, color = "#ffffff" }) => {
    const meshRef = useRef();
    const texture = useTexture({ map: '/assets/butterfly.png' });
    const [hovered, setHovered] = useState(false);

    // Add random offset to flight
    const randomOffset = useMemo(() => Math.random() * 100, []);
    const speed = useMemo(() => 0.5 + Math.random() * 0.5, []);

    useFrame((state, delta) => {
        if (meshRef.current) {
            meshRef.current.rotation.z += delta * 0.2;
            if (hovered) {
                meshRef.current.scale.setScalar(THREE.MathUtils.lerp(meshRef.current.scale.x, 1.8, 0.1));
            } else {
                meshRef.current.scale.setScalar(THREE.MathUtils.lerp(meshRef.current.scale.x, 1.5, 0.1));
            }
            // Complex flight path
            const time = state.clock.elapsedTime * speed + randomOffset;
            meshRef.current.position.y = position[1] + Math.sin(time) * 0.5;
            meshRef.current.position.x = position[0] + Math.cos(time * 0.5) * 0.5;
        }
    });

    return (
        <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
            <mesh
                ref={meshRef}
                position={position}
                onPointerOver={() => { document.body.style.cursor = 'pointer'; setHovered(true); }}
                onPointerOut={() => { document.body.style.cursor = 'auto'; setHovered(false); }}
            >
                <planeGeometry args={[3, 3]} />
                <meshBasicMaterial
                    map={texture.map}
                    transparent
                    alphaTest={0.01}
                    side={THREE.DoubleSide}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                    color={color}
                    toneMapped={false}
                />
            </mesh>
        </Float>
    );
};

const ButterflySystem = () => {
    const butterflies = useMemo(() => {
        const colors = ['#00F0FF', '#FF00FF', '#CCFF00', '#FFFFFF', '#FFAA00'];
        const items = [];
        for (let i = 0; i < 15; i++) {
            items.push({
                pos: [
                    (Math.random() - 0.5) * 25,
                    (Math.random() - 0.5) * 10 + 2,
                    (Math.random() - 0.5) * 10
                ],
                color: colors[Math.floor(Math.random() * colors.length)],
                key: i
            });
        }
        return items;
    }, []);

    return (
        <>
            {butterflies.map(b => (
                <Butterfly key={b.key} position={b.pos} color={b.color} />
            ))}
        </>
    );
};

// --- Main Scene Component ---
const Scene = () => {
    return (
        <AuraBackground>
            <ReactiveCones />

            <ErrorBoundary fallback={null}>
                <Suspense fallback={null}>
                    <ButterflySystem />
                </Suspense>
            </ErrorBoundary>

            {/* Dice closer to foreground and offset */}
            <GlowingDice position={[-4, -1, 5]} />
        </AuraBackground>
    );
};

// --- UI Overlay ---
const TextShuffle = ({ text, className }) => {
    return (
        <div className={`flex cursor-default ${className}`}>
            {text.split('').map((char, i) => (
                <span
                    key={i}
                    className="inline-block origin-bottom hover:-translate-y-2 hover:rotate-12 transition-transform duration-300"
                >
                    {char === ' ' ? '\u00A0' : char}
                </span>
            ))}
        </div>
    );
};

const FrontPage = ({ onStart }) => {
    return (
        <div className="relative w-full h-screen overflow-hidden bg-sky-300">
            <div className="absolute inset-0 z-0">
                <Canvas shadows camera={{ position: [0, 0, 10], fov: 50 }}>
                    <ErrorBoundary fallback={null}>
                        <Suspense fallback={null}>
                            <Scene />
                        </Suspense>
                    </ErrorBoundary>
                </Canvas>
            </div>

            <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
                <div className="w-[85%] md:w-[75%] max-w-7xl h-[80vh] rounded-[3rem] backdrop-blur-md bg-white/0 border border-white/10 shadow-glass flex flex-col items-center justify-center p-8 md:p-12 pointer-events-auto relative overflow-hidden transition-all duration-500">

                    <div className="flex flex-col items-center justify-center space-y-6 md:space-y-12 z-20">
                        <p
                            className="text-white text-lg md:text-2xl font-sans font-light tracking-[0.2em] uppercase text-center drop-shadow-md"
                        >
                            Augmented User Reality Assistant
                        </p>

                        <div
                            className="transition-all duration-1000 ease-out"
                        >
                            <TextShuffle
                                text="AURA"
                                className="text-8xl md:text-[10rem] lg:text-[14rem] font-serif text-white leading-none tracking-tight drop-shadow-2xl"
                            />
                        </div>

                        <button
                            onClick={onStart}
                            className="mt-8 px-12 py-5 bg-[#ccff00] text-black font-sans font-bold text-xl rounded-full shadow-lg transition-all duration-300 tracking-widest uppercase hover:text-[#2ba6ff] hover:scale-105 hover:shadow-[0_0_30px_rgba(204,255,0,0.8)]"
                        >
                            Start Your Journey
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FrontPage;
