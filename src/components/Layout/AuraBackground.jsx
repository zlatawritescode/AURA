/* eslint-disable react/no-unknown-property */
import React, { useRef, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { Cloud, useTexture, Sky, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

// --- Error Handling for Setup ---
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }
    static getDerivedStateFromError(error) { return { hasError: true }; }
    componentDidCatch(error, errorInfo) { console.error("BG/Env Error:", error, errorInfo); }
    render() {
        if (this.state.hasError) return null;
        return this.props.children;
    }
}

const InfiniteClouds = () => {
    const groupRef = useRef();
    useFrame((state, delta) => {
        if (groupRef.current) {
            groupRef.current.position.x += delta * 1;
            if (groupRef.current.position.x > 30) {
                groupRef.current.position.x = -30;
            }
        }
    });
    return (
        <group>
            <group ref={groupRef}>
                <Cloud opacity={0.6} speed={0.2} width={30} depth={5} segments={20} position={[0, 5, -10]} />
                <Cloud opacity={0.6} speed={0.2} width={30} depth={5} segments={20} position={[-30, 2, -12]} />
            </group>
            <Cloud opacity={0.3} speed={0.1} width={50} depth={10} segments={30} position={[0, -5, -20]} />
        </group>
    );
};

const GrassFloor = () => {
    const texture = useTexture('/assets/grass.png');
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(32, 32);
    return (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.1, 0]} receiveShadow>
            <planeGeometry args={[200, 200]} />
            <meshStandardMaterial map={texture} color="#55aa00" roughness={1} />
        </mesh>
    );
};

const AuraBackground = ({ children }) => {
    return (
        <>
            <Sky sunPosition={[100, 20, 100]} turbidity={0.5} rayleigh={0.5} mieCoefficient={0.005} mieDirectionalG={0.8} />
            <ambientLight intensity={1.2} />
            <directionalLight position={[10, 10, 5]} intensity={1.5} castShadow />
            <pointLight position={[-5, 5, 5]} intensity={2} color="#40E0D0" />

            <Sparkles count={80} scale={15} size={8} speed={0.4} opacity={0.6} color="#ffffff" />

            <ErrorBoundary fallback={null}>
                <Suspense fallback={null}>
                    <InfiniteClouds />
                </Suspense>
            </ErrorBoundary>

            <ErrorBoundary fallback={null}>
                <Suspense fallback={null}>
                    <GrassFloor />
                </Suspense>
            </ErrorBoundary>

            {children}
        </>
    );
};

export default AuraBackground;
