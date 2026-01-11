import React, { useState } from 'react';
import FrontPage from './components/Layout/FrontPage';
import BubbleUI from './components/Quiz/BubbleUI';
import GuideReveal from './components/Quiz/GuideReveal';
import AuraRoom from './components/Room/AuraRoom';
import AuraChat from './components/Chat/AuraChat';
import { MusicProvider } from './context/MusicContext';

function App() {
  const [phase, setPhase] = useState('start');
  const [quizResult, setQuizResult] = useState(null);

  const handleStart = () => {
    setPhase('quiz');
  };

  const handleQuizComplete = (result) => {
    setQuizResult(result);
    localStorage.setItem('aura_data_v1', JSON.stringify({
      agent: result.agent,
      quizAnswers: result.answers,
      visionBoard: [],
      achievements: [],
      identity: { name: 'User', song: 'N/A', aesthetic: 'Frutiger' }
    }));

    setPhase('reveal');
  };

  const handleRevealComplete = () => {
    setPhase('room');
  };

  return (
    <MusicProvider>
      <div className="w-full h-screen bg-black text-white">
        {phase === 'start' && <FrontPage onStart={handleStart} />}
        {phase === 'quiz' && <BubbleUI onComplete={handleQuizComplete} />}
        {phase === 'reveal' && (
          <>
            <GuideReveal agent={quizResult?.agent} onComplete={handleRevealComplete} />
            <AuraChat agent={quizResult?.agent} />
          </>
        )}
        {phase === 'room' && (
          <>
            <AuraRoom />
            <AuraChat agent={quizResult?.agent} />
          </>
        )}
      </div>
    </MusicProvider>
  );
}

export default App;
