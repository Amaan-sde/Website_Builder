import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Sparkles, ArrowRight, Layers, Sliders, Smartphone, Laptop, Code2, Globe, Terminal, Play, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import ThreeHeroCanvas from './ThreeHeroCanvas';

const PROMPT_SUGGESTIONS = [
    { label: '⚡ Next-Gen SaaS', text: 'A futuristic telemetry SaaS platform with real-time cluster metrics, interactive charts, and API sandbox' },
    { label: '🛍️ Streetwear Drop', text: 'A luxury streetwear and sneaker e-commerce store with 3D product showcase and instant checkout' },
    { label: '🦾 AI Robotics Lab', text: 'Autonomous robotics studio with humanoid spec sheets, research papers, and interactive simulator' },
    { label: '🎨 Creative Agency', text: 'Award-winning digital art and design agency portfolio with case studies and interactive cursor trails' }
];

export default function HeroSection({ onOpenLogin }) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [promptText, setPromptText] = useState('');
    const [suggestionIndex, setSuggestionIndex] = useState(0);
    const [generationStep, setGenerationStep] = useState(0);
    const [isGeneratingDemo, setIsGeneratingDemo] = useState(true);

    // Auto-rotate live demo simulation in the floating 3D browser window
    useEffect(() => {
        const timer = setInterval(() => {
            setGenerationStep(prev => (prev + 1) % 5);
        }, 3200);
        return () => clearInterval(timer);
    }, []);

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
        <section className="relative min-h-screen flex flex-col justify-center items-center pt-28 pb-20 px-4 md:px-8 overflow-hidden" id="hero">
            {/* Background Three.js WebGL canvas */}
            <ThreeHeroCanvas />

            {/* Ambient vignette and cosmic radial glow */}
            <div className="absolute inset-0 pointer-events-none z-10 bg-gradient-to-b from-transparent via-transparent to-[#05050c]" />
            <div
                className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] md:w-[1100px] h-[450px] rounded-full pointer-events-none z-10 opacity-25"
                style={{
                    background: 'radial-gradient(circle, rgba(99, 102, 241, 0.4) 0%, rgba(168, 85, 247, 0.2) 40%, transparent 70%)',
                    filter: 'blur(90px)'
                }}
            />

            {/* Hero Main Content */}
            <div className="relative z-20 max-w-6xl w-full mx-auto text-center flex flex-col items-center">
                {/* Eyebrow Badge */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-6 text-xs md:text-sm font-medium backdrop-blur-xl"
                    style={{
                        background: 'linear-gradient(135deg, rgba(99,102,241,0.18), rgba(168,85,247,0.12))',
                        border: '1px solid rgba(129, 140, 248, 0.35)',
                        boxShadow: '0 0 25px rgba(99,102,241,0.2)'
                    }}
                >
                    <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-indigo-200">The Next-Gen AI Website Operating System</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-semibold border border-indigo-400/30">v2.4 Live</span>
                </motion.div>

                {/* Hero Headline */}
                <motion.h1
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                    className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tight leading-[1.04] mb-6 max-w-5xl"
                >
                    <span className="text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">Imagine It.</span><br />
                    <span className="bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
                        Build It.
                    </span>{' '}
                    <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent">
                        Own It.
                    </span>
                </motion.h1>

                {/* Supporting Description */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="text-base sm:text-xl md:text-2xl max-w-2xl text-slate-300 font-normal leading-relaxed mb-10"
                >
                    Turn your ideas into stunning websites with AI. Customize every detail visually without writing code, and deploy your creation to production in seconds.
                </motion.p>

                {/* AI Prompt Input Bar Component */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full max-w-3xl mb-6 relative group"
                >
                    <div
                        className="absolute -inset-1 rounded-2xl opacity-70 group-hover:opacity-100 transition-opacity duration-500 blur-lg"
                        style={{
                            background: 'linear-gradient(135deg, rgba(99,102,241,0.5), rgba(168,85,247,0.4), rgba(6,182,212,0.4))'
                        }}
                    />
                    <div
                        className="relative rounded-xl p-1.5 md:p-2 backdrop-blur-2xl transition-all duration-300"
                        style={{
                            background: 'rgba(13, 15, 30, 0.88)',
                            border: '1px solid rgba(255, 255, 255, 0.12)',
                            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255,255,255,0.1)'
                        }}
                    >
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2">
                            <div className="flex items-center gap-2.5 px-3 text-indigo-400 shrink-0">
                                <Sparkles className="w-5 h-5 animate-pulse text-indigo-400" />
                                <span className="text-xs font-mono uppercase tracking-wider text-indigo-300 font-bold hidden sm:inline">AI Prompt</span>
                            </div>
                            <input
                                id="hero-prompt-input"
                                type="text"
                                value={promptText}
                                onChange={(e) => setPromptText(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder={PROMPT_SUGGESTIONS[suggestionIndex].text}
                                className="flex-1 bg-transparent border-none outline-none text-sm md:text-base text-white placeholder-slate-400 px-2 py-2"
                            />
                            <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
                                <span className="text-[11px] font-mono text-slate-400 hidden lg:inline">
                                    ⌘ + Enter
                                </span>
                                <button
                                    id="hero-generate-btn"
                                    onClick={handleStartBuilding}
                                    className="btn-primary group/btn relative overflow-hidden px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 shadow-lg hover:shadow-indigo-500/25 transition-all"
                                    style={{
                                        background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)'
                                    }}
                                >
                                    <span>Start Building</span>
                                    <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Instant Prompt Chips */}
                    <div className="flex flex-wrap items-center justify-center gap-2 mt-3.5">
                        <span className="text-xs text-slate-400 font-medium mr-1">Try instantly:</span>
                        {PROMPT_SUGGESTIONS.map((item, idx) => (
                            <button
                                key={idx}
                                onClick={() => setPromptText(item.text)}
                                className="text-xs px-3 py-1 rounded-full border transition-all duration-200 backdrop-blur-md"
                                style={{
                                    background: 'rgba(255, 255, 255, 0.04)',
                                    borderColor: 'rgba(255, 255, 255, 0.1)',
                                    color: '#cbd5e1'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.6)';
                                    e.currentTarget.style.background = 'rgba(99, 102, 241, 0.15)';
                                    e.currentTarget.style.color = '#ffffff';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                                    e.currentTarget.style.color = '#cbd5e1';
                                }}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </motion.div>

                {/* Secondary Actions */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                    className="flex items-center gap-4 text-sm text-slate-400 mb-12"
                >
                    <a
                        href="/templates"
                        className="inline-flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                    >
                        <span>Browse 24+ Production Templates</span>
                        <span>&rarr;</span>
                    </a>
                    <span>&bull;</span>
                    <span className="text-slate-400">No Credit Card Required</span>
                    <span>&bull;</span>
                    <span className="text-slate-400">Export Real Clean Code</span>
                </motion.div>

                {/* ------------------------------------------------------------- */}
                {/* Massive Floating 3D Browser Stage — Active Website Generation */}
                {/* ------------------------------------------------------------- */}
                <motion.div
                    initial={{ opacity: 0, y: 40, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.9, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full relative mt-4 max-w-5xl"
                    style={{ perspective: 1400 }}
                >
                    {/* Floating companion: Live Inspector Card (Left) */}
                    <div
                        className="hidden lg:flex flex-col absolute -left-12 top-16 z-30 w-56 rounded-xl p-3.5 backdrop-blur-2xl text-left border shadow-2xl transition-transform hover:-translate-y-1"
                        style={{
                            background: 'rgba(12, 14, 28, 0.85)',
                            borderColor: 'rgba(139, 92, 246, 0.4)',
                            transform: 'rotateY(14deg) rotateX(4deg) translateZ(40px)',
                            boxShadow: '0 20px 40px rgba(0,0,0,0.6), 0 0 25px rgba(139,92,246,0.2)'
                        }}
                    >
                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 text-xs">
                            <span className="flex items-center gap-1.5 font-mono text-purple-300 font-semibold">
                                <Sliders className="w-3.5 h-3.5" /> DOM Inspector
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-[10px] text-purple-200 font-mono">SELECTED</span>
                        </div>
                        <div className="space-y-1.5 font-mono text-[11px] text-slate-300">
                            <div className="flex justify-between">
                                <span className="text-slate-400">Target:</span>
                                <span className="text-indigo-300">&lt;button.btn-primary&gt;</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-400">Background:</span>
                                <span className="inline-flex items-center gap-1">
                                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" />
                                    <span>#6366f1</span>
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Border Radius:</span>
                                <span>12px</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Padding:</span>
                                <span>12px 28px</span>
                            </div>
                            <div className="flex justify-between text-emerald-400 pt-1 border-t border-white/5">
                                <span>Visual Edit:</span>
                                <span>Active &bull; Live</span>
                            </div>
                        </div>
                    </div>

                    {/* Floating companion: Mobile Responsive Viewport (Right) */}
                    <div
                        className="hidden lg:flex flex-col absolute -right-10 top-24 z-30 w-44 rounded-2xl p-2 backdrop-blur-2xl border shadow-2xl transition-transform hover:-translate-y-1"
                        style={{
                            background: 'rgba(10, 12, 24, 0.9)',
                            borderColor: 'rgba(56, 189, 248, 0.4)',
                            transform: 'rotateY(-16deg) rotateX(6deg) translateZ(50px)',
                            boxShadow: '0 25px 45px rgba(0,0,0,0.6), 0 0 25px rgba(56,189,248,0.2)'
                        }}
                    >
                        <div className="h-4 flex items-center justify-center gap-1 mb-1">
                            <div className="w-10 h-1 rounded-full bg-slate-700" />
                        </div>
                        <div className="rounded-xl overflow-hidden bg-[#070814] p-2.5 text-left border border-white/5">
                            <div className="flex items-center justify-between text-[10px] text-slate-400 mb-2">
                                <span className="font-bold text-white">Quantum</span>
                                <span className="text-cyan-400 font-mono">Mobile 375px</span>
                            </div>
                            <div className="w-full h-12 rounded-lg bg-gradient-to-br from-indigo-950 to-slate-900 border border-indigo-500/20 p-1.5 mb-2">
                                <div className="w-16 h-2 rounded bg-indigo-400/60 mb-1" />
                                <div className="w-10 h-1.5 rounded bg-slate-500/60" />
                            </div>
                            <div className="grid grid-cols-2 gap-1 mb-2">
                                <div className="h-9 rounded bg-white/5 border border-white/5" />
                                <div className="h-9 rounded bg-white/5 border border-white/5" />
                            </div>
                            <div className="w-full py-1 rounded bg-indigo-500 text-center text-[9px] font-bold text-white">
                                1-Click Launch
                            </div>
                        </div>
                    </div>

                    {/* Main Floating 3D Browser Chassis */}
                    <div
                        className="relative rounded-2xl overflow-hidden backdrop-blur-2xl border text-left transition-all duration-500"
                        style={{
                            background: 'linear-gradient(180deg, rgba(18, 20, 38, 0.96) 0%, rgba(9, 10, 20, 0.98) 100%)',
                            borderColor: 'rgba(129, 140, 248, 0.35)',
                            boxShadow: '0 30px 80px rgba(0, 0, 0, 0.8), 0 0 50px rgba(99, 102, 241, 0.25), inset 0 1px 0 rgba(255,255,255,0.15)'
                        }}
                    >
                        {/* Browser Chrome Header */}
                        <div className="px-4 py-3 bg-[#0d0f1e]/90 border-b border-white/10 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                                <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                                <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
                            </div>

                            {/* Address Bar */}
                            <div className="flex items-center gap-2 px-4 py-1 rounded-lg bg-[#070814]/90 border border-white/10 text-xs font-mono text-slate-300 w-full max-w-md mx-4 justify-between">
                                <div className="flex items-center gap-2 truncate">
                                    <span className="text-emerald-400 text-xs">🔒</span>
                                    <span className="text-slate-400">https://</span>
                                    <span className="text-indigo-300 font-semibold">code2cloud.online</span>
                                    <span className="text-slate-400">/site/quantum-ai</span>
                                </div>
                                <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                                    LIVE SSL
                                </span>
                            </div>

                            <div className="flex items-center gap-2 text-xs text-slate-400">
                                <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono text-[11px] border border-indigo-400/30">
                                    AI Synthesizer
                                </span>
                            </div>
                        </div>

                        {/* Interactive Dynamic Website Generation Body */}
                        <div className="p-6 md:p-10 min-h-[420px] bg-gradient-to-b from-[#090b16] via-[#0b0d1e] to-[#070812] relative overflow-hidden">
                            {/* Scanning Laser Line */}
                            <motion.div
                                animate={{ x: ['-100%', '200%'] }}
                                transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' }}
                                className="absolute top-0 bottom-0 w-24 bg-gradient-to-r from-transparent via-indigo-500/15 to-transparent pointer-events-none"
                            />

                            {/* Assembling Website Preview */}
                            <div className="max-w-4xl mx-auto space-y-6">
                                {/* Website Top Nav */}
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5 }}
                                    className="flex items-center justify-between pb-4 border-b border-white/10"
                                >
                                    <div className="flex items-center gap-2">
                                        <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center font-bold text-white text-xs shadow-md">
                                            Q
                                        </div>
                                        <span className="text-sm font-bold text-white tracking-wider">QUANTUM.AI</span>
                                    </div>
                                    <div className="hidden sm:flex items-center gap-6 text-xs text-slate-300">
                                        <span className="hover:text-white cursor-pointer transition-colors">Neural Engine</span>
                                        <span className="hover:text-white cursor-pointer transition-colors">Benchmarks</span>
                                        <span className="hover:text-white cursor-pointer transition-colors">Telemetry</span>
                                        <span className="hover:text-white cursor-pointer transition-colors">Documentation</span>
                                    </div>
                                    <button className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition-colors">
                                        Deploy Model
                                    </button>
                                </motion.div>

                                {/* Hero Banner Inside Preview */}
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center py-4">
                                    <div className="md:col-span-7 space-y-4">
                                        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-[11px] font-mono text-cyan-300">
                                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                                            AUTONOMOUS CODE FABRIC
                                        </div>
                                        <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                                            Scale intelligent cloud infra at <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-cyan-300">wire-speed</span>
                                        </h2>
                                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-lg">
                                            Zero-config distributed clusters with multi-region failover, real-time telemetry streaming, and automated canary deployments.
                                        </p>
                                        <div className="flex items-center gap-3 pt-2">
                                            {/* Highlighted Visual Editor Element */}
                                            <div className="relative group/btn-inspect">
                                                <div className="absolute -inset-1 rounded-lg border-2 border-dashed border-purple-400 animate-pulse pointer-events-none" />
                                                <button className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold shadow-lg">
                                                    Launch Console &rarr;
                                                </button>
                                                <span className="absolute -top-6 left-0 bg-purple-600 text-white text-[9px] font-mono px-1.5 py-0.5 rounded font-bold shadow">
                                                    &lt;btn.active-focus&gt;
                                                </span>
                                            </div>
                                            <button className="px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-semibold transition-colors">
                                                View Live Evals
                                            </button>
                                        </div>
                                    </div>

                                    {/* Bento Metrics Card inside Preview */}
                                    <div className="md:col-span-5 space-y-3">
                                        <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-950/60 to-purple-950/40 border border-indigo-500/30 backdrop-blur-md">
                                            <div className="flex justify-between items-center text-xs text-slate-300 mb-2">
                                                <span className="font-semibold text-white">Cluster P99 Latency</span>
                                                <span className="text-emerald-400 font-mono font-bold">14.2 ms</span>
                                            </div>
                                            <div className="h-12 w-full flex items-end gap-1.5 pt-2">
                                                {[35, 45, 60, 40, 75, 55, 90, 65, 80, 95, 70, 85].map((val, i) => (
                                                    <div
                                                        key={i}
                                                        className="flex-1 rounded-t bg-gradient-to-t from-indigo-500 to-cyan-400 transition-all duration-300"
                                                        style={{ height: `${val}%`, opacity: 0.7 + (i / 30) }}
                                                    />
                                                ))}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2.5 text-left">
                                            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                                                <div className="text-[10px] text-slate-400 font-mono">REPLICAS</div>
                                                <div className="text-base font-bold text-white">3 Nodes (Load Balanced)</div>
                                            </div>
                                            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                                                <div className="text-[10px] text-slate-400 font-mono">STATUS</div>
                                                <div className="text-base font-bold text-emerald-400 flex items-center gap-1">
                                                    <CheckCircle2 className="w-3.5 h-3.5" /> 100% UP
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Floating Toolbar Badge at Bottom of Browser */}
                            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-3 px-4 py-1.5 rounded-full bg-[#0d0f1e]/90 border border-white/15 backdrop-blur-xl shadow-xl text-xs">
                                <span className="flex items-center gap-1.5 text-indigo-300 font-mono text-[11px]">
                                    <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
                                    AI Generation Phase: Complete
                                </span>
                                <span className="text-slate-500">&bull;</span>
                                <span className="text-slate-300 text-[11px]">Click any element to edit visually</span>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
