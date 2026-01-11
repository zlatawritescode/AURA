import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, useTexture, Text, Html } from '@react-three/drei';
import * as THREE from 'three';
import { getStorage } from '../../services/Storage';

import VisionBoard from './Walls/VisionBoard';
import TrophyRoom from './Walls/TrophyRoom';
import IdentityHub from './Walls/IdentityHub';

// OS Components
import AuraOSBar from './OS/AuraOSBar';
import PaintBrowser from './OS/PaintBrowser';
import StickyNotes from './OS/StickyNotes';
import { Float } from '@react-three/drei';
import { useMemo } from 'react';

// Reusing Butterfly System from FrontPage but tailored for Room size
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
                meshRef.current.scale.setScalar(THREE.MathUtils.lerp(meshRef.current.scale.x, 0.8, 0.1));
            } else {
                meshRef.current.scale.setScalar(THREE.MathUtils.lerp(meshRef.current.scale.x, 0.5, 0.1));
            }
            // Complex flight path
            const time = state.clock.elapsedTime * speed + randomOffset;
            meshRef.current.position.y = position[1] + Math.sin(time) * 0.5;
            meshRef.current.position.x = position[0] + Math.cos(time * 0.5) * 2; // Wider X movement
            meshRef.current.position.z = position[2] + Math.sin(time * 0.3) * 2; // Z movement

            // Look ahead (simplified)
            meshRef.current.rotation.y = Math.sin(time * 0.5) * 0.5;
        }
    });

    return (
        <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
            <mesh
                ref={meshRef}
                position={position}
                onPointerOver={() => { document.body.style.cursor = 'pointer'; setHovered(true); }}
                onPointerOut={() => { document.body.style.cursor = 'auto'; setHovered(false); }}
                scale={0.5}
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

const RoomButterflySystem = () => {
    const butterflies = useMemo(() => {
        const colors = ['#00F0FF', '#FF00FF', '#CCFF00', '#FFFFFF', '#FFAA00'];
        const items = [];
        for (let i = 0; i < 30; i++) {
            items.push({
                pos: [
                    (Math.random() - 0.5) * 20,
                    (Math.random()) * 8 + 2, // Height 2 to 10
                    (Math.random() - 0.5) * 20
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

const UtopiaSkybox = ({ texturePath }) => {
    const texture = useTexture(texturePath);
    return (
        <mesh>
            <sphereGeometry args={[50, 60, 40]} />
            <meshBasicMaterial map={texture} side={THREE.BackSide} toneMapped={false} />
        </mesh>
    );
};

const Room = ({ onWallClick, activeWall, isPaintOpen, closePaint, notes, setNotes }) => {
    return (
        <group>
            {/* Floor (Transparent/Reflective to blend with Skybox) */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -4, 0]}>
                <planeGeometry args={[30, 30]} />
                <meshStandardMaterial color="#ffffff" metalness={0.1} roughness={0.1} transparent opacity={0.3} />
                <gridHelper args={[30, 30, 0xffffff, 0xffffff]} position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]} />
            </mesh>

            {/* Ceiling */}
            {/* Omitted to see Skybox */}

            {/* Wall 1: Center (Vision Board) */}
            <group position={[0, 0, -8]}>
                <mesh onClick={() => onWallClick(1, [0, 0, -2], [0, 0, 0])}>
                    <boxGeometry args={[10, 6, 0.2]} />
                    <meshStandardMaterial color="#ffffff" metalness={0.2} roughness={0.1} transparent opacity={0.6} />
                </mesh>
                <VisionBoard id={1} active={activeWall === 1} />
            </group>

            {/* Wall 2: Left (Trophy Room) */}
            <group position={[-8, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <mesh onClick={() => onWallClick(2, [-2, 0, 0], [0, -Math.PI / 2, 0])}>
                    <boxGeometry args={[10, 6, 0.2]} />
                    <meshStandardMaterial color="#ffffff" metalness={0.2} roughness={0.1} transparent opacity={0.6} />
                </mesh>
                <TrophyRoom id={2} active={activeWall === 2} />
            </group>

            {/* Wall 3: Right (Identity Hub) */}
            <group position={[8, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
                <mesh onClick={() => onWallClick(3, [2, 0, 0], [0, Math.PI / 2, 0])}>
                    <boxGeometry args={[10, 6, 0.2]} />
                    <meshStandardMaterial color="#ffffff" metalness={0.2} roughness={0.1} transparent opacity={0.6} />
                </mesh>
                <IdentityHub id={3} active={activeWall === 3} />
            </group>

            {/* Wall 4: Back (Paint Browser) */}
            <group position={[0, 0, 8]} rotation={[0, Math.PI, 0]}>
                <mesh onClick={() => onWallClick(4, [0, 0, 3], [0, Math.PI, 0])}>
                    <boxGeometry args={[10, 6, 0.2]} />
                    <meshStandardMaterial color="#ffffff" metalness={0.2} roughness={0.1} transparent opacity={0.2} />
                </mesh>
                <group position={[0, 0, 0.2]}>
                    <PaintBrowser id={4} active={isPaintOpen || activeWall === 4} onClose={closePaint} />
                </group>
            </group>

            {/* Sticky Notes Floating in Space */}
            <StickyNotes notes={notes} setNotes={setNotes} />

        </group>
    );
};

const CameraController = ({ target }) => {
    const { camera, controls } = useThree();

    useEffect(() => {
        if (target && controls) {
            // Simplified camera movement would go here
            // controls.target.set(...)
        }
    }, [target, camera, controls]);

    return <OrbitControls enableZoom={true} enablePan={true} maxPolarAngle={Math.PI / 1.5} minPolarAngle={Math.PI / 4} maxDistance={20} />;
};

const AuraRoom = () => {
    const [userData, setUserData] = useState(null);
    const [targetView, setTargetView] = useState(null);
    const [activeWall, setActiveWall] = useState(null);

    // OS States
    const [isPaintOpen, setIsPaintOpen] = useState(true); // Open by default for showcase
    const [notes, setNotes] = useState([]);

    const [activeBackground, setActiveBackground] = useState('/assets/utopia_bg.png');

    useEffect(() => {
        setUserData(getStorage());
    }, []);

    const handleWallFocus = (id, pos, rot) => {
        console.log("Focusing Wall:", id);
        setActiveWall(id);
        setTargetView({ pos, rot });
    };

    const handleOpenApp = (app) => {
        if (app === 'paint') {
            setIsPaintOpen(true);
            setActiveWall(4); // Focus on paint wall
        }
        if (app === 'notes') {
            // Spawn a random note in front of the camera (simplified z space)
            const newNote = {
                id: Date.now(),
                initialPos: [(Math.random() - 0.5) * 4, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 4],
                text: ''
            };
            setNotes([...notes, newNote]);
        }
    };

    return (
        <div className="w-full h-full bg-black relative">
            {/* Global OS Toolbar */}
            <AuraOSBar onOpenApp={handleOpenApp} setBackground={setActiveBackground} />

            {/* Overlay UI for Agent (Moved down slightly to accommodate Bar) */}
            {userData?.agent && (
                <div className="absolute top-16 left-4 z-10 pointer-events-none">
                    <div className="glass-panel p-4 flex items-center gap-4 pointer-events-auto">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-black border-2 border-white shadow-lg
                                ${userData.agent === 'pearl' ? 'bg-yellow-400' :
                                userData.agent === 'nova' ? 'bg-blue-400' : 'bg-purple-400'}`}>
                            {userData.agent[0].toUpperCase()}
                        </div>
                        <div className="text-white drop-shadow-md">
                            <div className="font-bold uppercase tracking-widest text-shadow">{userData.agent}</div>
                            <div className="text-xs text-white/80">Online</div>
                        </div>
                    </div>
                </div>
            )}

            <Canvas shadows>
                <PerspectiveCamera makeDefault position={[0, 0, 1]} fov={60} />
                <Environment preset="city" />
                <ambientLight intensity={0.4} />
                <pointLight position={[0, 10, 0]} intensity={1.5} />
                <directionalLight position={[10, 10, 5]} intensity={1} castShadow />

                {/* Skybox */}
                <React.Suspense fallback={null}>
                    <UtopiaSkybox texturePath={activeBackground} />
                    <RoomButterflySystem />
                </React.Suspense>

                <Room
                    onWallClick={handleWallFocus}
                    activeWall={activeWall}
                    isPaintOpen={isPaintOpen}
                    closePaint={() => setIsPaintOpen(false)}
                    notes={notes}
                    setNotes={setNotes}
                />
                <CameraController target={targetView} />
            </Canvas>
        </div>
    );
};

export default AuraRoom;
