/* eslint-disable react/no-unknown-property */
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateText } from '../../services/ai';

const AuraChat = ({ agent }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Initialize/Reset chat when agent changes
    useEffect(() => {
        if (agent) {
            setMessages([
                { sender: 'agent', text: `Hello. I am ${agent}. I am here to guide you.` }
            ]);
        }
    }, [agent]);


    const handleSend = async () => {
        if (!inputText.trim()) return;

        const userMsg = { sender: 'user', text: inputText };
        setMessages(prev => [...prev, userMsg]);
        setInputText("");
        setIsLoading(true);

        try {
            const systemPrompt = `You are a mystical Aura Guide named ${agent || 'Guide'}. 
            Your personality is: ${agent === 'pearl' ? 'calm, shimmering, aquatic, wise' : agent === 'nova' ? 'fiery, energetic, bold, intense' : 'mysterious, lunar, quiet, reflective'}.
            Keep responses concise (max 2 sentences), aesthetic, and slightly cryptic but helpful.`;

            const text = await generateText(inputText, systemPrompt);

            setMessages(prev => [...prev, { sender: 'agent', text: text }]);
        } catch (error) {
            console.error("Chat Error:", error);
            setMessages(prev => [...prev, { sender: 'agent', text: `Error: ${error.message || "Connection failed"}. The stars are misaligned.` }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            {/* Floating Trigger Button */}
            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-8 right-8 z-50 w-16 h-16 rounded-full bg-white/20 backdrop-blur-xl border border-white/40 shadow-[0_0_20px_rgba(255,255,255,0.3)] flex items-center justify-center group overflow-hidden"
            >
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <span className="text-2xl">✨</span>
            </motion.button>

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 50, scale: 0.9 }}
                        className="fixed bottom-28 right-8 z-50 w-[350px] h-[500px] rounded-[2rem] bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-4 bg-white/10 border-b border-white/10 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 rounded-full ${agent === 'nova' ? 'bg-red-400' : agent === 'luna' ? 'bg-indigo-400' : 'bg-cyan-400'} shadow-[0_0_10px_currentColor] animate-pulse`} />
                                <span className="text-white font-serif italic text-lg tracking-wide uppercase">{agent || 'Guide'}</span>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="text-white/50 hover:text-white transition-colors">×</button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                            {messages.map((msg, i) => (
                                <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[80%] p-3 rounded-2xl text-sm font-medium leading-relaxed
                                        ${msg.sender === 'user'
                                            ? 'bg-white/20 text-white rounded-br-none'
                                            : 'bg-black/20 text-white/90 rounded-bl-none shadow-inner'
                                        }`}
                                    >
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-black/20 p-3 rounded-2xl rounded-bl-none">
                                        <div className="flex gap-1">
                                            <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce delay-0" />
                                            <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce delay-100" />
                                            <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce delay-200" />
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <div className="p-4 bg-white/5 border-t border-white/10">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                    placeholder="Ask your guide..."
                                    className="w-full bg-black/10 text-white placeholder-white/40 rounded-full py-3 px-4 pr-12 focus:outline-none focus:bg-black/20 transition-all border border-transparent focus:border-white/20"
                                />
                                <button
                                    onClick={handleSend}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/40 text-white transition-all"
                                >
                                    ↑
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default AuraChat;
