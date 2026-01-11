/* eslint-disable react/no-unknown-property */
import React, { useRef, useState, useEffect } from 'react';
import { Html } from '@react-three/drei';

const PaintBrowser = ({ id, active, onClose }) => {
    const [points, setPoints] = useState([]);
    const [color, setColor] = useState('#000000');
    const [isDrawing, setIsDrawing] = useState(false);

    // Canvas ref for drawing
    const canvasRef = useRef(null);

    // Initial setup for canvas
    useEffect(() => {
        if (canvasRef.current) {
            const canvas = canvasRef.current;
            canvas.width = 1500;
            canvas.height = 1100;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
    }, [active]); // Re-init when active to ensure size

    const startDrawing = (e) => {
        setIsDrawing(true);
        draw(e);
    };

    const stopDrawing = () => {
        setIsDrawing(false);
        const ctx = canvasRef.current?.getContext('2d');
        ctx?.beginPath();
    };

    const draw = (e) => {
        if (!isDrawing) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const rect = canvas.getBoundingClientRect();

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.strokeStyle = color;

        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y);
    };

    if (!active) return null;

    return (
        <group position={[0, 0, 0]}>
            {/* We position this group via the parent passing position prop */}
            <Html
                transform
                occlude
                position={[0, 0, 0.3]}
                rotation={[0, 0, 0]}
                scale={0.35}
                style={{ width: '1600px', height: '1200px' }}
            >
                <div className="w-full h-full bg-[#c0c0c0] border-[4px] border-t-white border-l-white border-b-[#808080] border-r-[#808080] shadow-xl flex flex-col font-sans select-none pointer-events-auto cursor-auto">
                    {/* Window Title Bar */}
                    <div className="h-8 bg-gradient-to-r from-[#000080] to-[#1084d0] flex items-center justify-between px-2 cursor-grab active:cursor-grabbing">
                        <div className="flex items-center gap-2">
                            <img src="/vite.svg" className="w-4 h-4" />
                            <span className="text-white font-bold text-sm tracking-wide">AuraPaint Browser - Internet Explorer 6.0</span>
                        </div>
                        <div className="flex gap-1">
                            <button className="w-5 h-5 bg-[#c0c0c0] border-t-white border-l-white border-b-black border-r-black border text-xs flex items-center justify-center font-bold pb-2">_</button>
                            <button className="w-5 h-5 bg-[#c0c0c0] border-t-white border-l-white border-b-black border-r-black border text-xs flex items-center justify-center font-bold pb-1">□</button>
                            <button onClick={onClose} className="w-5 h-5 bg-[#c0c0c0] border-t-white border-l-white border-b-black border-r-black border text-xs flex items-center justify-center font-bold pb-1 text-red-600">×</button>
                        </div>
                    </div>

                    {/* Menu Bar */}
                    <div className="h-6 bg-[#c0c0c0] flex items-center px-1 text-sm border-b border-gray-400">
                        <span className="px-2 hover:bg-[#000080] hover:text-white cursor-pointer">File</span>
                        <span className="px-2 hover:bg-[#000080] hover:text-white cursor-pointer">Edit</span>
                        <span className="px-2 hover:bg-[#000080] hover:text-white cursor-pointer">View</span>
                        <span className="px-2 hover:bg-[#000080] hover:text-white cursor-pointer">Image</span>
                        <span className="px-2 hover:bg-[#000080] hover:text-white cursor-pointer">Help</span>
                    </div>

                    {/* Tools & Canvas Area */}
                    <div className="flex-1 flex bg-[#808080] p-1 gap-1">
                        {/* Sidebar Tools */}
                        <div className="w-16 flex flex-col gap-1">
                            <div className="bg-[#c0c0c0] flex-1 border border-white flex flex-col items-center py-2 gap-2">
                                <div className="w-full px-1 grid grid-cols-2 gap-1">
                                    <button
                                        onClick={() => setColor('#000000')}
                                        className={`w-6 h-6 border-t-white border-l-white border-b-black border-r-black border bg-gray-200 active:border-inset active:border-black ${color === '#000000' ? 'bg-white' : ''}`}
                                        title="Pencil"
                                    >✏️</button>
                                    <button
                                        onClick={() => setColor('#ffffff')}
                                        className={`w-6 h-6 border-t-white border-l-white border-b-black border-r-black border bg-gray-200 active:border-inset active:border-black ${color === '#ffffff' ? 'bg-white' : ''}`}
                                        title="Eraser"
                                    >🧼</button>
                                </div>
                                <div className="mt-auto mb-2 w-full px-2 grid grid-cols-2 gap-0.5 bg-white border border-gray-500 p-1">
                                    {['#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080', '#808040', '#004040', '#0080ff', '#004080', '#ff0000', '#ffff00', '#00ff00', '#00ffff'].map(c => (
                                        <div
                                            key={c}
                                            className="w-4 h-4 cursor-pointer hover:scale-110"
                                            style={{ backgroundColor: c }}
                                            onClick={() => setColor(c)}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Drawing Canvas */}
                        <div className="flex-1 bg-[#c0c0c0] p-0.5 overflow-hidden flex items-center justify-center">
                            <canvas
                                ref={canvasRef}
                                className="bg-white cursor-crosshair shadow-[inset_2px_2px_0px_rgba(0,0,0,0.5)]"
                                onMouseDown={startDrawing}
                                onMouseUp={stopDrawing}
                                onMouseLeave={stopDrawing}
                                onMouseMove={draw}
                            />
                        </div>
                    </div>

                    {/* Status Bar */}
                    <div className="h-6 border-t border-gray-400 bg-[#c0c0c0] flex items-center px-2 text-xs gap-4 shadow-[inset_1px_1px_0px_white]">
                        <span>For Help, click Help Topics on the Help Menu.</span>
                    </div>
                </div>
            </Html>
        </group>
    );
};

export default PaintBrowser;
