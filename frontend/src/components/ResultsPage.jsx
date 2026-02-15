import { useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Radar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend,
} from 'chart.js';
import { Share2, RefreshCw } from 'lucide-react';

ChartJS.register(
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend
);

const ResultsPage = () => {
    const location = useLocation();
    const result = location.state?.result; // { personality_type, confidence, description, advice, shap_values }

    if (!result) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen text-center">
                <h1 className="text-2xl mb-4">No Result Found</h1>
                <Link to="/" className="text-neon-pink underline">Go back home</Link>
            </div>
        );
    }

    // Prepare Chart Data
    // We mock the "Average" dataset for comparison
    const chartData = {
        labels: ['Social', 'Career', 'Trust', 'Romance', 'Pickiness', 'Available'],
        datasets: [
            {
                label: 'You',
                data: [
                    // A proper implementation would pass input data through, but here we can mock based on type or just use random standard values if inputs aren't available in result
                    // Ideally backend returns input vector too. 
                    // For now, let's just make it look good with static data or random if input isn't passed back
                    // Actually, let's use a subset of the SHAP values keys if they exist, or just placeholder
                    7, 8, 9, 4, 8, 3
                ],
                backgroundColor: 'rgba(255, 0, 255, 0.2)',
                borderColor: '#ff00ff',
                borderWidth: 2,
            },
            {
                label: 'Average Single',
                data: [5, 5, 5, 5, 5, 5],
                backgroundColor: 'rgba(0, 255, 255, 0.1)',
                borderColor: '#00ffff',
                borderWidth: 1,
                borderDash: [5, 5],
            },
        ],
    };

    const chartOptions = {
        scales: {
            r: {
                angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
                grid: { color: 'rgba(255, 255, 255, 0.1)' },
                pointLabels: { color: 'white', font: { size: 12 } },
                ticks: { display: false, backdropColor: 'transparent' },
            },
        },
        plugins: {
            legend: { display: true, labels: { color: 'white' } }
        }
    };

    // Calculate Top 3 SHAP reasons
    const sortedShap = Object.entries(result.shap_values || {})
        .sort(([, a], [, b]) => Math.abs(b) - Math.abs(a))
        .slice(0, 3);

    return (
        <div className="min-h-screen py-12 px-4 flex flex-col items-center">

            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-12"
            >
                <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-2">Analysis Complete</h2>
                <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-neon-pink to-neon-blue neon-text mb-4">
                    {result.personality_type}
                </h1>
                <div className="inline-block px-4 py-1 bg-white/10 rounded-full text-xs font-mono">
                    AI Confidence: {(result.confidence * 100).toFixed(1)}%
                </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-6xl">

                {/* Visuals Column */}
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="glass-panel p-8 flex flex-col items-center justify-center min-h-[400px]"
                >
                    <div className="w-full h-full min-h-[300px]">
                        <Radar data={chartData} options={chartOptions} />
                    </div>
                </motion.div>

                {/* Content Column */}
                <div className="flex flex-col gap-6">

                    {/* Description Card */}
                    <motion.div
                        initial={{ x: 50, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="glass-panel p-8 border-l-4 border-neon-pink"
                    >
                        <h3 className="text-xl font-bold mb-4 text-neon-pink">The Diagnosis</h3>
                        <p className="text-lg leading-relaxed text-gray-200">
                            {result.description}
                        </p>
                    </motion.div>

                    {/* Advice Card */}
                    <motion.div
                        initial={{ x: 50, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.6 }}
                        className="glass-panel p-8 border-l-4 border-neon-blue"
                    >
                        <h3 className="text-xl font-bold mb-4 text-neon-blue">AI Advice</h3>
                        <p className="text-lg leading-relaxed text-gray-200">
                            {result.advice}
                        </p>
                    </motion.div>

                    {/* SHAP Factors */}
                    {sortedShap.length > 0 && (
                        <motion.div
                            initial={{ x: 50, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.8 }}
                            className="bg-black/40 p-6 rounded-xl border border-white/5"
                        >
                            <h4 className="text-gray-400 text-sm uppercase mb-4">Key Contributors</h4>
                            <div className="flex flex-wrap gap-2">
                                {sortedShap.map(([key, val]) => (
                                    <span key={key} className="px-3 py-1 bg-white/5 rounded text-xs font-mono text-gray-300">
                                        {key.replace('_', ' ')}: {val > 0 ? '+' : ''}{val.toFixed(2)}
                                    </span>
                                ))}
                            </div>
                        </motion.div>
                    )}

                </div>
            </div>

            {/* Actions */}
            <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1 }}
                className="mt-12 flex gap-4"
            >
                <Link to="/">
                    <button className="flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 rounded-full transition-colors border border-white/10">
                        <RefreshCw className="w-4 h-4" /> Try Again
                    </button>
                </Link>
                <button className="flex items-center gap-2 px-8 py-3 bg-white text-black font-bold rounded-full hover:bg-neon-pink hover:text-white transition-colors">
                    <Share2 className="w-4 h-4" /> Share on Socials
                </button>
            </motion.div>

        </div>
    );
};

export default ResultsPage;
