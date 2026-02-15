import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { predictPersonality } from '../api';
import { ChevronRight, Loader2 } from 'lucide-react';

const QUESTIONS = [
    {
        id: "reply_speed",
        text: "Your crush texts you. How fast do you reply?",
        minLabel: "Leave them on read for 3 days",
        maxLabel: "Before the notification appears (Instant)",
    },
    {
        id: "career_focus",
        text: "Your dream job or your dream partner?",
        minLabel: "Love is all that matters",
        maxLabel: "I'm married to the grind",
    },
    {
        id: "trust_issues",
        text: "Their phone is unlocked on the table. You...",
        minLabel: "Don't even look",
        maxLabel: "Go through 5 years of DMs",
    },
    {
        id: "pickiness",
        text: "They are perfect but wear cargo shorts. Dealbreaker?",
        minLabel: "No, fashion can be fixed",
        maxLabel: "Yes, immediately blocked",
    },
    {
        id: "romantic_level",
        text: "Do you believe in 'The One'?",
        minLabel: "Love is a chemical reaction",
        maxLabel: "I have my wedding Pinterest board ready",
    },
    {
        id: "social_energy",
        text: "Ideal Friday night?",
        minLabel: "Headphones and solitude",
        maxLabel: "Clubbing until 4 AM",
    },
    {
        id: "texting_frequency",
        text: "How much communication do you need?",
        minLabel: "One text a week is fine",
        maxLabel: "24/7 Live Stream",
    },
    {
        id: "jealousy_level",
        text: "They like an ex's photo on Instagram.",
        minLabel: "Whatever, they're history",
        maxLabel: "I'm burning their house down (figuratively)",
    },
    {
        id: "self_growth_focus",
        text: "How much time do you spend 'working on yourself'?",
        minLabel: "I am perfect as is",
        maxLabel: "Daily therapy & meditation grind",
    },
    {
        id: "emotional_availability",
        text: "Sharing deep feelings makes you feel...",
        minLabel: "Nauseous / Run away",
        maxLabel: "Empowered & Connected",
    }
];

const Questionnaire = ({ onComplete }) => {
    const navigate = useNavigate();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [loading, setLoading] = useState(false);
    const [direction, setDirection] = useState(0); // For slide animation

    // Check if API is running, if not provide mock result for demo simplicity 
    // (though in production we'd want to force API)

    const handleAnswer = (value) => {
        const questionId = QUESTIONS[currentIndex].id;
        setAnswers(prev => ({ ...prev, [questionId]: value }));
    };

    const handleNext = async () => {
        if (currentIndex < QUESTIONS.length - 1) {
            setDirection(1);
            setCurrentIndex(prev => prev + 1);
        } else {
            await submitResults();
        }
    };

    const submitResults = async () => {
        setLoading(true);
        try {
            // Ensure all fields are integers
            const formattedData = {};
            QUESTIONS.forEach(q => {
                formattedData[q.id] = parseInt(answers[q.id] || 5);
            });

            // Call API
            const result = await predictPersonality(formattedData);

            // Pass result to parent state or context
            // In a real app we might use context or navigate state
            // Here we use aprop callback or navigate state

            // We'll navigate with state
            navigate('/result', { state: { result } });
        } catch (error) {
            console.error("Submission failed", error);
            // Fallback for demo if backend isn't running
            alert("Backend connection failed. Make sure Python API is running!");
            setLoading(false);
        }
    };

    const currentQ = QUESTIONS[currentIndex];
    const currentVal = answers[currentQ.id] || 5;

    return (
        <div className="flex flex-col items-center justify-center min-h-screen px-4 w-full max-w-2xl mx-auto">
            {/* Progress Bar */}
            <div className="w-full h-1 bg-white/10 rounded-full mb-12 overflow-hidden">
                <motion.div
                    className="h-full bg-neon-pink shadow-[0_0_10px_#ff00ff]"
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentIndex + 1) / QUESTIONS.length) * 100}%` }}
                />
            </div>

            <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                    key={currentIndex}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                    className="w-full glass-panel p-8 md:p-12 text-center"
                >
                    <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">
                        Question {currentIndex + 1} / {QUESTIONS.length}
                    </h2>

                    <h3 className="text-2xl md:text-3xl font-bold mb-12">
                        {currentQ.text}
                    </h3>

                    <div className="flex flex-col gap-6">
                        <div className="flex justify-between text-xs text-gray-400 font-mono uppercase">
                            <span>{currentQ.minLabel}</span>
                            <span>{currentQ.maxLabel}</span>
                        </div>

                        <input
                            type="range"
                            min="1"
                            max="10"
                            value={currentVal}
                            onChange={(e) => handleAnswer(e.target.value)}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-neon-blue hover:accent-neon-pink transition-colors"
                        />

                        <div className="text-4xl font-black text-neon-blue">
                            {currentVal}
                        </div>
                    </div>
                </motion.div>
            </AnimatePresence>

            <motion.button
                onClick={handleNext}
                disabled={loading}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="mt-12 px-12 py-4 bg-white text-black font-bold text-lg rounded-full flex items-center gap-2 hover:bg-neon-blue transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {loading ? <Loader2 className="animate-spin" /> : (
                    currentIndex === QUESTIONS.length - 1 ? "Analyze Personality" : "Next Question"
                )}
                {!loading && <ChevronRight />}
            </motion.button>
        </div>
    );
};

export default Questionnaire;
