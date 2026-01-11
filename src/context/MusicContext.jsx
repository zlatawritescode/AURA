import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

const MusicContext = createContext();

export const MusicProvider = ({ children }) => {
    const [musicFile, setMusicFile] = useState(null);
    const [trackName, setTrackName] = useState('No track loaded');
    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState(0.5);
    const audioRef = useRef(null);

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = volume;
        }
    }, [volume]);

    const loadMusic = (file, name) => {
        const url = URL.createObjectURL(file);
        setMusicFile(url);
        setTrackName(name);
        if (audioRef.current) {
            audioRef.current.src = url;
        }
    };

    const togglePlay = () => {
        if (audioRef.current && musicFile) {
            if (isPlaying) {
                audioRef.current.pause();
            } else {
                audioRef.current.play();
            }
        }
    };

    return (
        <MusicContext.Provider value={{
            musicFile,
            trackName,
            isPlaying,
            volume,
            setVolume,
            loadMusic,
            togglePlay
        }}>
            {children}
            <audio
                ref={audioRef}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
            />
        </MusicContext.Provider>
    );
};

export const useMusic = () => useContext(MusicContext);
