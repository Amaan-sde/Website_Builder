import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Terminal, FileCode, CheckCircle, ArrowRight, Code2, Cpu } from 'lucide-react';

const GENERATION_STAGES = [
    {
        stage: 'Prompt Ingestion',
        icon: Sparkles,
        detail: 'Analyzing semantic entities, design tone, and technical requirements...',
        badge: 'GEMINI 2.0 FLASH'
    },
    {
        stage: 'Multi-File Architecture',
        icon: FileCode,
        detail: 'Synthesizing index.html, styles.css, and interactive configurator.js...',
        badge: 'STRUCTURED OUTPUT'
    },
    {
        stage: 'Component Assembly',
        icon: Cpu,
        detail: 'Assembling glass navigation, responsive hero, spec cards, and preorder flow...',
        badge: 'REACT ENGINE'
    },
    {
        stage: 'Production Ready',
        icon: CheckCircle,
        detail: 'Zero broken markup. 100% accessible, responsive, and deploy-ready.',
        badge: 'VALIDATED'
    }
];

export default function SceneIdeaToWebsite() {
    const [activeStage, setActiveStage] = useState(0);
    const [typedCodeIdx, setTypedCodeIdx] = useState(0);

    useEffect(() => {
        const stageInterval = setInterval(() => {
            setActiveStage(prev => (prev + 1) % GENERATION_STAGES.length);
        }, 3600);
        return () => clearInterval(stageInterval);
    }, []);

    return (
        <section className="relative py-32 px-4 md:px-8 max-w-7xl mx-auto" id="how-it-works">
            {/* Section Header */}
            <div className="text-center max-w-3xl mx-auto mb-20">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-mono font-semibold mb-4">
                    <span>SCENE 01 &bull; SYNTHESIS</span>
                </div>
                <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight mb-6">
                    From Idea to Production Website in <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400">Seconds</span>
                </h2>
                <p className="text-base sm:text-xl text-slate-300 font-normal leading-relaxed">
                    No template cliches. Just describe what you envision in plain conversational language, and our structured neural engine builds complete, production-ready code with real copy and styles.
                </p>
            </div>

            {/* Interactive Dual-Chamber Stage: Prompt Engine + Live Assembled Output */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left Chamber: Prompt Interface & Generation Pipeline */}
                <div className="lg:col-span-5 space-y-6">
                    {/* Simulated Prompt Box */}
                    <div
                        className="rounded-2xl p-6 backdrop-blur-xl border text-left"
                        style={{
                            background: 'rgba(15, 17, 32, 0.85)',
                            borderColor: 'rgba(99, 102, 241, 0.3)',
                            boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
                        }}
                    >
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10 text-xs font-mono">
                            <span className="flex items-center gap-2 text-indigo-300 font-semibold">
                                <Terminal className="w-4 h-4 text-indigo-400" /> NATURAL LANGUAGE INPUT
                            </span>
                            <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                                ACTIVE PARSER
                            </span>
                        </div>

                        <div className="font-mono text-xs sm:text-sm text-slate-200 leading-relaxed bg-[#080914] p-4 rounded-xl border border-white/5 relative">
                            <span className="text-indigo-400">user:~$</span> "Build an ultra-luxury electric hypercar showcase with interactive 3D configurator, zero-to-sixty telemetry metrics, and a VIP reservation modal."
                            <span className="inline-block w-2 h-4 bg-indigo-400 ml-1.5 animate-pulse align-middle" />
                        </div>
                    </div>

                    {/* Stepper Pipeline */}
                    <div className="space-y-3">
                        {GENERATION_STAGES.map((s, idx) => {
                            const IconComponent = s.icon;
                            const isActive = idx === activeStage;
                            const isDone = idx < activeStage;

                            return (
                                <div
                                    key={idx}
                                    onClick={() => setActiveStage(idx)}
                                    className={`p-4 rounded-xl border transition-all duration-300 cursor-pointer flex items-center gap-4 ${
                                        isActive
                                            ? 'bg-indigo-950/40 border-indigo-500/50 shadow-lg shadow-indigo-500/10'
                                            : isDone
                                            ? 'bg-white/[0.02] border-white/10 opacity-80'
                                            : 'bg-transparent border-white/5 opacity-50'
                                    }`}
                                >
                                    <div
                                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-sm font-bold transition-colors ${
                                            isActive
                                                ? 'bg-indigo-600 text-white shadow-lg'
                                                : isDone
                                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                                : 'bg-white/5 text-slate-400'
                                        }`}
                                    >
                                        <IconComponent className="w-5 h-5" />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-1">
                                            <h4 className={`text-sm font-semibold ${isActive ? 'text-white' : 'text-slate-300'}`}>
                                                {s.stage}
                                            </h4>
                                            <span className="text-[10px] font-mono text-indigo-300 bg-indigo-500/20 px-2 py-0.5 rounded border border-indigo-400/25">
                                                {s.badge}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-400 truncate">
                                            {s.detail}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Right Chamber: Synthesized Live Website Mockup in 3D Perspective */}
                <div className="lg:col-span-7">
                    <div
                        className="rounded-2xl overflow-hidden border backdrop-blur-2xl text-left shadow-2xl relative"
                        style={{
                            background: 'linear-gradient(180deg, #0e1022 0%, #070814 100%)',
                            borderColor: 'rgba(129, 140, 248, 0.3)',
                            boxShadow: '0 30px 70px rgba(0,0,0,0.7), 0 0 40px rgba(99,102,241,0.15)'
                        }}
                    >
                        {/* Browser Bar */}
                        <div className="px-4 py-3 bg-[#0a0c1a] border-b border-white/10 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-red-500/80" />
                                <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                            </div>
                            <div className="text-xs font-mono text-indigo-300 px-3 py-1 rounded bg-[#05060f] border border-white/5">
                                live-synthesizer / aether-ev.com
                            </div>
                            <div className="text-[11px] text-emerald-400 font-mono flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                                100% GENERATED
                            </div>
                        </div>

                        {/* Assembled Content Inside Preview */}
                        <div className="p-6 md:p-8 space-y-6 bg-gradient-to-b from-[#0b0d1e] to-[#060710]">
                            {/* EV Website Nav */}
                            <div className="flex justify-between items-center pb-4 border-b border-white/10 text-xs">
                                <span className="text-base font-black tracking-widest text-white">AETHER // EV</span>
                                <div className="hidden sm:flex gap-4 text-slate-400 font-mono text-[11px]">
                                    <span className="text-white">SPECIFICATIONS</span>
                                    <span>AERODYNAMICS</span>
                                    <span>BATTERY TECH</span>
                                </div>
                                <button className="px-3 py-1.5 rounded bg-white text-black font-bold text-xs">
                                    Reserve Slot
                                </button>
                            </div>

                            {/* EV Hero */}
                            <div className="relative rounded-2xl p-6 md:p-8 bg-gradient-to-r from-indigo-950/80 via-slate-900 to-purple-950/60 border border-indigo-500/20 overflow-hidden">
                                <div className="max-w-md space-y-3 relative z-10">
                                    <div className="text-[11px] font-mono text-indigo-300 uppercase tracking-widest">
                                        LIMITED PRODUCTION &bull; CHASSIS 001
                                    </div>
                                    <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                                        The 1,800 HP Electric Tri-Motor Gran Turismo
                                    </h3>
                                    <p className="text-xs text-slate-300">
                                        Carbon-monocoque aerodynamics with active downforce wings and solid-state 120 kWh cell architecture.
                                    </p>
                                    <div className="flex gap-3 pt-2">
                                        <button className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors">
                                            Configure Vehicle
                                        </button>
                                        <button className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors">
                                            Telemetry Data
                                        </button>
                                    </div>
                                </div>

                                {/* Graphic Accents */}
                                <div className="absolute right-4 bottom-4 hidden sm:block font-mono text-right text-xs text-slate-500">
                                    <div className="text-2xl font-black text-white">1.82s</div>
                                    <div>0-60 MPH</div>
                                </div>
                            </div>

                            {/* Spec Grid */}
                            <div className="grid grid-cols-3 gap-3">
                                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-center">
                                    <div className="text-xs text-slate-400 font-mono">TOP SPEED</div>
                                    <div className="text-lg font-bold text-white mt-1">260 MPH</div>
                                </div>
                                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-center">
                                    <div className="text-xs text-slate-400 font-mono">RANGE</div>
                                    <div className="text-lg font-bold text-cyan-300 mt-1">520 MILES</div>
                                </div>
                                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-center">
                                    <div className="text-xs text-slate-400 font-mono">CHARGING</div>
                                    <div className="text-lg font-bold text-emerald-400 mt-1">12 MINS (80%)</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
