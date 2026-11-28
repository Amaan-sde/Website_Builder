import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Sparkles, ArrowRight, Video, Sliders, Layers, Eye, CheckCircle2, Play } from 'lucide-react';
import StudioHeroCanvas from './StudioHeroCanvas';

const PROMPT_SUGGESTIONS = [
    { label: '⚡ Next-Gen SaaS', text: 'A futuristic telemetry SaaS platform with real-time cluster metrics, interactive charts, and API sandbox' },
    { label: '🛍️ Streetwear Drop', text: 'A luxury streetwear and sneaker e-commerce store with 3D product showcase and instant checkout' },
    { label: '🦾 AI Robotics Lab', text: 'Autonomous robotics studio with humanoid spec sheets, research papers, and interactive simulator' },
    { label: '🎨 Creative Agency', text: 'Award-winning digital art and design agency portfolio with case studies and interactive cursor trails' }
];

const CINEMATIC_STAGES = [
    { id: 0, title: 'Scene 01: The Idea', desc: 'Character inputs natural language prompt' },
    { id: 1, title: 'Scene 02: Creation', desc: 'AI synthesizes multi-file website on laptop' },
    { id: 2, title: 'Scene 03: Visual Editor', desc: 'Button emerges from screen into 3D space' },
    { id: 3, title: 'Scene 04: Deployment', desc: '1-click load-balanced cluster launch' },
    { id: 4, title: 'Scene 05: The Reveal', desc: 'Full studio pullback with live URL' }
];

export default function HeroCinematicSection({ onOpenLogin }) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [promptText, setPromptText] = useState('');
    const [suggestionIndex, setSuggestionIndex] = useState(0);
    const [activeStage, setActiveStage] = useState(0);
    const [autoPlay, setAutoPlay] = useState(true);

    // Auto-advance cinematic camera scenes every 6 seconds unless paused by user
    useEffect(() => {
        if (!autoPlay) return;
        const interval = setInterval(() => {
            setActiveStage(prev => (prev + 1) % CINEMATIC_STAGES.length);
        }, 5800);
        return () => clearInterval(interval);
    }, [autoPlay]);

    // Rotate placeholder suggestions
    useEffect(() => {
        const interval = setInterval(() => {
            setSuggestionIndex(i => (i + 1) % PROMPT_SUGGESTIONS.length);
        }, 4500);
        return () => clearInterval(interval);
    }, []);

    const handleStartBuilding = () => {
        if (!user) {
            onOpenLogin();
            return;
        }
        const finalPrompt = promptText.trim() || PROMPT_SUGGESTIONS[suggestionIndex].text;
        navigate('/dashboard', { state: { initialPrompt: finalPrompt } });
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            handleStartBuilding();
        }
    };

    return (
        <section className="relative min-h-screen flex flex-col justify-between pt-24 pb-12 px-4 md:px-8 overflow-hidden" id="hero">
            {/* The 3D Human x AI Creation Studio WebGL Scene */}
            <StudioHeroCanvas activeStage={activeStage} />

            {/* Ambient vignette and cosmic radial glow */}
            <div className="absolute inset-0 pointer-events-none z-10 bg-gradient-to-r from-[#05050c]/90 via-[#05050c]/40 to-transparent w-full md:w-3/5" />
            <div className="absolute inset-0 pointer-events-none z-10 bg-gradient-to-t from-[#05050c] via-transparent to-transparent h-48 bottom-0" />

            {/* Hero Main Content: Left-Aligned Cinematic Composition */}
            <div className="relative z-20 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto pt-6">
                {/* Left Side: Product Typography, Storytelling & Prompt Bar */}
                <div className="lg:col-span-6 text-left space-y-6">
                    {/* Eyebrow Badge */}
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-medium backdrop-blur-xl"
                        style={{
                            background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(168,85,247,0.15))',
                            border: '1px solid rgba(129, 140, 248, 0.35)',
                            boxShadow: '0 0 25px rgba(99,102,241,0.25)'
                        }}
                    >
                        <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                        <span className="text-indigo-200">HUMAN × AI CREATION STUDIO</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-400/30">
                            LIVE 3D
                        </span>
                    </motion.div>

                    {/* Headline */}
                    <motion.h1
                        initial={{ opacity: 0, y: 22 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.1 }}
                        className="text-5xl sm:text-7xl font-black tracking-tight leading-[1.04]"
                    >
                        <span className="text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">Your Ideas.</span><br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300">
                            Our Intelligence.
                        </span><br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-teal-300">
                            Your Creation.
                        </span>
                    </motion.h1>

                    {/* Supporting Description */}
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.2 }}
                        className="text-base sm:text-lg text-slate-300 font-normal leading-relaxed max-w-xl"
                    >
                        Generate websites with AI. Shape every pixel with visual editing. Take your creation live to production with Code2Cloud in seconds.
                    </motion.p>

                    {/* AI Prompt Input Bar */}
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.3 }}
                        className="w-full max-w-xl relative group pt-2"
                    >
                        <div
                            className="absolute -inset-1 rounded-2xl opacity-60 group-hover:opacity-100 transition-opacity duration-500 blur-lg"
                            style={{
                                background: 'linear-gradient(135deg, rgba(99,102,241,0.5), rgba(168,85,247,0.4), rgba(6,182,212,0.4))'
                            }}
                        />
                        <div
                            className="relative rounded-xl p-1.5 backdrop-blur-2xl transition-all duration-300"
                            style={{
                                background: 'rgba(12, 14, 28, 0.92)',
                                border: '1px solid rgba(255, 255, 255, 0.14)',
                                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7)'
                            }}
                        >
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1.5">
                                <div className="flex items-center gap-2 px-2.5 text-indigo-400 shrink-0">
                                    <Sparkles className="w-4 h-4 text-indigo-400" />
                                </div>
                                <input
                                    type="text"
                                    value={promptText}
                                    onChange={(e) => setPromptText(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder={PROMPT_SUGGESTIONS[suggestionIndex].text}
                                    className="flex-1 bg-transparent border-none outline-none text-xs sm:text-sm text-white placeholder-slate-400 px-2 py-1.5"
                                />
                                <button
                                    onClick={handleStartBuilding}
                                    className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/30 transition-all shrink-0 cursor-pointer"
                                >
                                    <span>Start Building</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>

                        {/* Suggestion Chips */}
                        <div className="flex flex-wrap items-center gap-2 mt-3">
                            <span className="text-xs text-slate-400 font-mono">Try:</span>
                            {PROMPT_SUGGESTIONS.map((item, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setPromptText(item.text)}
                                    className="text-[11px] px-2.5 py-0.5 rounded-full border transition-all backdrop-blur-md cursor-pointer"
                                    style={{
                                        background: 'rgba(255, 255, 255, 0.04)',
                                        borderColor: 'rgba(255, 255, 255, 0.1)',
                                        color: '#cbd5e1'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.6)';
                                        e.currentTarget.style.color = '#ffffff';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                                        e.currentTarget.style.color = '#cbd5e1';
                                    }}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    </motion.div>

                    {/* Secondary Navigation Badges */}
                    <div className="flex items-center gap-4 text-xs text-slate-400 pt-2 font-mono">
                        <a href="/templates" className="text-indigo-400 hover:text-indigo-300 font-semibold no-underline">
                            Browse 24+ Templates →
                        </a>
                        <span>•</span>
                        <span>Zero Lock-In</span>
                        <span>•</span>
                        <span>Full Source Code</span>
                    </div>
                </div>

                {/* Right Side: Reserved for 3D Camera Focus on the Human Character & Laptop */}
                <div className="lg:col-span-6 pointer-events-none relative min-h-[380px] lg:min-h-[500px]">
                    {/* Floating Contextual Badges over the 3D scene */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.5 }}
                        className="absolute right-4 top-8 p-3.5 rounded-xl backdrop-blur-xl border border-white/10 text-left font-mono text-xs shadow-2xl hidden sm:block pointer-events-auto"
                        style={{ background: 'rgba(12, 15, 30, 0.82)' }}
                    >
                        <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5">
                            <span className="text-indigo-300 font-bold">STUDIO WORKSTATION</span>
                            <span className="text-emerald-400">ONLINE</span>
                        </div>
                        <div className="text-white font-semibold">Active Human Creator</div>
                        <div className="text-[11px] text-slate-400 mt-1">
                            Typing • Editing • Deploying
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Bottom Director's Camera Deck: Control the 5 Cinematic Movie Scenes */}
            <div className="relative z-20 max-w-5xl mx-auto w-full pt-8">
                <div
                    className="rounded-2xl p-2.5 backdrop-blur-2xl border flex flex-wrap items-center justify-between gap-2 shadow-2xl"
                    style={{
                        background: 'rgba(10, 12, 24, 0.9)',
                        borderColor: 'rgba(255, 255, 255, 0.12)'
                    }}
                >
                    <div className="flex items-center gap-2 pl-3 text-xs font-mono text-slate-400">
                        <Video className="w-4 h-4 text-indigo-400" />
                        <span className="font-bold text-white hidden sm:inline">3D MOVIE STAGES:</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                        {CINEMATIC_STAGES.map((stg) => {
                            const isCurrent = activeStage === stg.id;
                            return (
                                <button
                                    key={stg.id}
                                    onClick={() => {
                                        setAutoPlay(false);
                                        setActiveStage(stg.id);
                                    }}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all duration-200 cursor-pointer ${
                                        isCurrent
                                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/40 scale-105'
                                            : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                                    }`}
                                >
                                    {stg.title}
                                </button>
                            );
                        })}
                    </div>

                    <button
                        onClick={() => setAutoPlay(prev => !prev)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
                            autoPlay ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-400 bg-white/5'
                        }`}
                        title="Toggle Auto Camera Playback"
                    >
                        {autoPlay ? 'AUTO PLAYING' : 'PAUSED'}
                    </button>
                </div>
            </div>
        </section>
    );
}
