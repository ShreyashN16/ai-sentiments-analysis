import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';

const LandingPage = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen text-center px-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="max-w-4xl"
            >
                <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-neon-purple/50 bg-neon-purple/10 backdrop-blur-md">
                    <Sparkles className="w-4 h-4 text-neon-purple" />
                    <span className="text-sm font-medium tracking-wide text-neon-purple uppercase">AI Personality Analysis</span>
                </div>

                <h1 className="text-6xl md:text-8xl font-black mb-6 leading-tight">
                    Why Are You <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-pink to-neon-blue neon-text">
                        Still Single?
                    </span>
                </h1>

                <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-2xl mx-auto leading-relaxed">
                    Our AI isn't here to comfort you. It's here to roast you into self-improvement.
                    Based on 2,000+ dating profiles and machine learning.
                </p>

                <Link to="/questions">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="group relative px-8 py-4 bg-white text-black text-lg font-bold rounded-full overflow-hidden transition-all hover:bg-neon-blue hover:text-black shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_40px_rgba(0,255,255,0.6)]"
                    >
                        <span className="relative z-10 flex items-center gap-2">
                            Reveal My Fate <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </span>
                    </motion.button>
                </Link>
            </motion.div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 1 }}
                className="absolute bottom-8 text-xs text-gray-500 uppercase tracking-widest"
            >
                Powered by Python & XGBoost
            </motion.div>
        </div>
    );
};

export default LandingPage;
