import React, { useState, useRef, useEffect } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const StickyNote = ({ id, initialPos, text, onDelete, onUpdate }) => {
    const [pos, setPos] = useState(initialPos);
    const [isDragging, setIsDragging] = useState(false);
    const noteRef = useRef();

    // Simple drag logic (planar drag on XY plane relative to camera or fixed plane)
    // For simplicity in this specialized room, we will just use HTML drag events on the overlay
    // and map them vaguely or just allow text editing in place. 
    // Actually, distinct 3D objects with Html overlay is best.

    return (
        <group position={pos}>
            <Html transform position={[0, 0, 0.1]} scale={0.15}>
                <div className="w-48 h-48 bg-[#fff740] shadow-lg transform rotate-[-2deg] hover:rotate-0 transition-transform duration-200 flex flex-col p-2 font-handwriting">
                    <div className="flex justify-between items-start mb-1 opacity-50 hover:opacity-100 transition-opacity">
                        <div className="w-2 h-2 rounded-full bg-red-400/50" />
                        <button onClick={() => onDelete(id)} className="text-red-500 hover:text-red-700 font-bold text-xs">×</button>
                    </div>
                    <textarea
                        className="w-full h-full bg-transparent resize-none outline-none text-gray-800 text-lg leading-tight"
                        value={text}
                        onChange={(e) => onUpdate(id, e.target.value)}
                        placeholder="Note..."
                    />
                </div>
            </Html>
            {/* Visual backing for 3D presence */}
            <mesh>
                <planeGeometry args={[0.8, 0.8]} />
                <meshBasicMaterial color="#fff740" transparent opacity={0.5} />
            </mesh>
        </group>
    );
};

const StickyNotes = ({ notes, setNotes }) => {
    const updateNote = (id, newText) => {
        setNotes(notes.map(n => n.id === id ? { ...n, text: newText } : n));
    };

    const deleteNote = (id) => {
        setNotes(notes.filter(n => n.id !== id));
    };

    return (
        <group>
            {notes.map(note => (
                <StickyNote
                    key={note.id}
                    {...note}
                    onUpdate={updateNote}
                    onDelete={deleteNote}
                />
            ))}
        </group>
    );
};

export default StickyNotes;
