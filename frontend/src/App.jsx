import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import LandingPage from './components/LandingPage';
import Questionnaire from './components/Questionnaire';
import ResultsPage from './components/ResultsPage';
import ThreeScene from './ThreeScene';

function App() {
    const [result, setResult] = useState(null);

    return (
        <Router>
            <div className="relative min-h-screen overflow-hidden text-white font-sans selection:bg-neon-pink selection:text-white">
                {/* Background 3D Scene */}
                <div className="fixed inset-0 z-0">
                    <ThreeScene />
                </div>

                {/* Content Overlay */}
                <div className="relative z-10 flex flex-col min-h-screen backdrop-blur-sm bg-black/30">
                    <Routes>
                        <Route path="/" element={<LandingPage />} />
                        <Route path="/questions" element={<Questionnaire onComplete={setResult} />} />
                        <Route path="/result" element={<ResultsPage result={result} />} />
                    </Routes>
                </div>
            </div>
        </Router>
    );
}

export default App;
