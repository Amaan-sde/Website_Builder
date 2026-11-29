import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
    Sparkles, ArrowRight, Play, Pause, Compass, Video,
    ZoomIn, ZoomOut, RotateCw, ChevronDown
} from 'lucide-react';
import StudioHeroCanvas from './StudioHeroCanvas';

const PROMPT_SUGGESTIONS = [
    { label: '⚡ Futuristic SaaS', text: 'Create a futuristic telemetry SaaS platform with real-time cluster charts and dark UI' },
    { label: '🏎️ Automotive EV', text: 'Create a premium automotive website with a futuristic design and interactive configurator' },
    { label: '🛍️ Luxury Retail', text: 'A minimalist luxury streetwear store with animated product gallery and instant checkout' },
    { label: '🎨 Creative Studio', text: 'An award-winning digital design agency portfolio with interactive 3D showcase' }
];

const CHAPTERS = [
    { id: 0, progress: 0.01, label: '01 The Idea', short: 'Prompt' },
    { id: 1, progress: 0.20, label: '02 Over-Shoulder', short: 'Angle' },
    { id: 2, progress: 0.36, label: '03 AI Creation', short: 'AI Build' },
    { id: 3, progress: 0.56, label: '04 Visual Editor', short: 'Edit 3D' },
    { id: 4, progress: 0.78, label: '05 Deployment', short: 'Deploy' },
    { id: 5, progress: 0.94, label: '06 Reveal', short: 'Live' }
];

const ORBIT_PRESETS = [
    { label: 'Workstation', pos: [2.50, 0.60, -2.15], target: [-0.26, -0.08, 0.30] },
    { label: 'Front Wall', pos: [0.0, 0.58, 2.30], target: [0.0, 0.58, -4.98] },
    { label: 'Back Wall', pos: [0.0, 0.58, -2.30], target: [0.0, 0.58, 4.98] },
    { label: 'Harry Potter', pos: [-2.30, 0.55, 1.2], target: [5.48, 0.55, 1.2] },
    { label: 'Cars & Disney', pos: [2.30, 0.55, -1.8], target: [-5.48, 0.55, -1.8] }
];

export default function HeroCinematicSection({ onOpenLogin }) {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [promptText, setPromptText] = useState('');
    const [suggestionIndex, setSuggestionIndex] = useState(0);

    // 3D Playback & Camera Control State
    const [cameraMode, setCameraMode] = useState('cinematic'); // 'cinematic' | 'explore'
    const [isPlaying, setIsPlaying] = useState(true);
    const [isRotating, setIsRotating] = useState(false);
    const [seekCommand, setSeekCommand] = useState(null);
    const [orbitPresetCommand, setOrbitPresetCommand] = useState(null);
    const [zoomCommand, setZoomCommand] = useState(null);

    // High-performance direct DOM references for 60fps movie timeline elements
    // Completely decouples GSAP continuous progress updates from React virtual DOM reconciliations!
    const [activeChapterIdx, setActiveChapterIdx] = useState(0);
    const activeChapterRef = useRef(0);
    const progressBarRef = useRef(null);
    const percentTextRef = useRef(null);
    const circleProgressRef = useRef(null);
    const scrubberInputRef = useRef(null);
    const movieProgressRef = useRef(0);

    // Rotate placeholder prompt hint
    useEffect(() => {
        const interval = setInterval(() => {
            setSuggestionIndex((i) => (i + 1) % PROMPT_SUGGESTIONS.length);
        }, 4800);
        return () => clearInterval(interval);
    }, []);

    const handleProgressChange = useCallback((p) => {
        movieProgressRef.current = p;
        if (progressBarRef.current) {
            progressBarRef.current.style.width = `${p * 100}%`;
        }
        if (percentTextRef.current) {
            percentTextRef.current.textContent = `${Math.round(p * 100)}%`;
        }
        if (circleProgressRef.current) {
            circleProgressRef.current.style.strokeDashoffset = `${2 * Math.PI * 19 * (1 - p)}`;
        }
        if (scrubberInputRef.current) {
            scrubberInputRef.current.value = p;
        }

        // Only trigger a React state re-render when a chapter boundary actually changes (once every ~4 seconds)
        let newChapterIdx = 0;
        for (let i = CHAPTERS.length - 1; i >= 0; i--) {
            if (p >= CHAPTERS[i].progress - 0.04) {
                newChapterIdx = i;
                break;
            }
        }
        if (newChapterIdx !== activeChapterRef.current) {
            activeChapterRef.current = newChapterIdx;
            setActiveChapterIdx(newChapterIdx);
        }
    }, []);

    const handleModeChange = useCallback((mode) => {
        setCameraMode(mode);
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

    const handleSelectChapter = (progress) => {
        movieProgressRef.current = progress;
        if (progressBarRef.current) progressBarRef.current.style.width = `${progress * 100}%`;
        if (percentTextRef.current) percentTextRef.current.textContent = `${Math.round(progress * 100)}%`;
        if (circleProgressRef.current) circleProgressRef.current.style.strokeDashoffset = `${2 * Math.PI * 19 * (1 - progress)}`;
        if (scrubberInputRef.current) scrubberInputRef.current.value = progress;

        let newChapterIdx = 0;
        for (let i = CHAPTERS.length - 1; i >= 0; i--) {
            if (progress >= CHAPTERS[i].progress - 0.04) {
                newChapterIdx = i;
                break;
            }
        }
        if (newChapterIdx !== activeChapterRef.current) {
            activeChapterRef.current = newChapterIdx;
            setActiveChapterIdx(newChapterIdx);
        }

        setSeekCommand({ progress, ts: Date.now() });
    };

    const handlePresetClick = (preset) => {
        setCameraMode('explore');
        setOrbitPresetCommand({ ...preset, ts: Date.now() });
    };

    return (
        <section
            className="relative min-h-screen flex flex-col justify-between pt-20 pb-8 px-4 md:px-8 overflow-x-clip"
            id="hero"
        >
            {/* Interactive 3D Studio WebGL Viewport */}
            <StudioHeroCanvas
                cameraMode={cameraMode}
                isPlaying={isPlaying}
                seekCommand={seekCommand}
                orbitPresetCommand={orbitPresetCommand}
                zoomCommand={zoomCommand}
                onProgressChange={handleProgressChange}
                onModeChange={handleModeChange}
                onRotatingChange={setIsRotating}
            />

            {/* Soft Left Readability Vignette Only — leaves Right & Center 3D Character completely vivid, smoothly hides during 360° rotation */}
            <div className={`absolute inset-y-0 left-0 w-full lg:w-[50%] pointer-events-none z-10 bg-gradient-to-r from-[#05050c]/88 via-[#05050c]/45 to-transparent transition-opacity duration-300 ease-out ${
                isRotating ? 'opacity-0' : 'opacity-100'
            }`} />
            <div className="absolute inset-x-0 bottom-0 h-36 pointer-events-none z-10 bg-gradient-to-t from-[#05050c] via-[#05050c]/60 to-transparent" />

            {/* Top Mode Switcher Bar: [CINEMATIC EXPERIENCE] vs [EXPLORE 360°] */}
            <div className="relative z-20 max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 pt-2 pointer-events-none">
                <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 border border-white/10 backdrop-blur-xl text-[11px] font-mono text-slate-300 pointer-events-auto">
                    <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>LIVE 3D STUDIO • DRAG ANYWHERE TO ROTATE 360°</span>
                </div>

                {/* Primary Camera Mode Selector + Zoom Controls */}
                <div className="flex flex-wrap items-center gap-2 pointer-events-auto ml-auto">
                    <div
                        className="flex items-center p-1 rounded-xl backdrop-blur-2xl border shadow-xl"
                        style={{ background: 'rgba(10, 12, 24, 0.88)', borderColor: 'rgba(255,255,255,0.14)' }}
                    >
                        <button
                            id="mode-cinematic-btn"
                            onClick={() => setCameraMode('cinematic')}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                                cameraMode === 'cinematic'
                                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                                    : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            <Video className="w-3.5 h-3.5" />
                            <span>CINEMATIC EXPERIENCE</span>
                        </button>
                        <button
                            id="mode-explore-btn"
                            onClick={() => setCameraMode('explore')}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                                cameraMode === 'explore'
                                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                                    : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            <Compass className="w-3.5 h-3.5" />
                            <span>EXPLORE 360°</span>
                        </button>
                    </div>

                    {/* Explicit Zoom +/- Buttons (keeps normal page wheel scrolling completely intact!) */}
                    <div
                        className="flex items-center p-1 rounded-xl backdrop-blur-2xl border gap-1 shadow-xl"
                        style={{ background: 'rgba(10, 12, 24, 0.88)', borderColor: 'rgba(255,255,255,0.14)' }}
                    >
                        <button
                            id="zoom-in-btn"
                            onClick={() => {
                                setCameraMode('explore');
                                setZoomCommand({ factor: 0.82, ts: Date.now() });
                            }}
                            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                            title="Zoom In 3D Studio"
                        >
                            <ZoomIn className="w-4 h-4" />
                        </button>
                        <button
                            id="zoom-out-btn"
                            onClick={() => {
                                setCameraMode('explore');
                                setZoomCommand({ factor: 1.2, ts: Date.now() });
                            }}
                            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                            title="Zoom Out 3D Studio"
                        >
                            <ZoomOut className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Hero Main Foreground Content (Left Column) */}
            <div className="relative z-20 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-center my-auto py-4 pointer-events-none">
                <div className={`lg:col-span-6 xl:col-span-5 text-left space-y-5 transition-all duration-300 ease-out ${
                    isRotating ? 'opacity-0 scale-[0.98] pointer-events-none' : 'opacity-100 scale-100 pointer-events-auto'
                }`}>
                    {/* Eyebrow Badge */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-semibold backdrop-blur-xl"
                        style={{
                            background: 'rgba(99,102,241,0.16)',
                            border: '1px solid rgba(129, 140, 248, 0.35)'
                        }}
                    >
                        <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="text-indigo-200">AI GENERATOR × VISUAL EDITOR</span>
                    </motion.div>

                    {/* Headline */}
                    <motion.h1
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.08 }}
                        className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.06] text-white"
                    >
                        Your Ideas.<br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-cyan-300">
                            Our Intelligence.
                        </span><br />
                        Your Creation.
                    </motion.h1>

                    {/* Supporting Description */}
                    <motion.p
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.16 }}
                        className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-md"
                    >
                        Generate websites with AI. Shape every pixel with visual editing. Take your creation live with Code2Cloud.
                    </motion.p>

                    {/* Real AI Prompt Input Box */}
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.24 }}
                        className="w-full max-w-lg"
                    >
                        <div
                            className="rounded-xl p-1.5 backdrop-blur-2xl border shadow-2xl"
                            style={{
                                background: 'rgba(12, 14, 28, 0.92)',
                                borderColor: 'rgba(129, 140, 248, 0.28)'
                            }}
                        >
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1">
                                <input
                                    id="hero-prompt-input"
                                    type="text"
                                    value={promptText}
                                    onChange={(e) => setPromptText(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder={PROMPT_SUGGESTIONS[suggestionIndex].text}
                                    className="flex-1 bg-transparent border-none outline-none text-xs sm:text-sm text-white placeholder-slate-400 px-3 py-2"
                                />
                                <button
                                    id="hero-start-building"
                                    onClick={handleStartBuilding}
                                    className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/30 transition-all shrink-0 cursor-pointer"
                                >
                                    <span>Start Building</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>

                        {/* Suggestion Pills */}
                        <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                            {PROMPT_SUGGESTIONS.map((item, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setPromptText(item.text)}
                                    className="text-[11px] px-2.5 py-0.5 rounded-full border transition-all cursor-pointer"
                                    style={{
                                        background: 'rgba(255,255,255,0.04)',
                                        borderColor: 'rgba(255,255,255,0.1)',
                                        color: '#cbd5e1'
                                    }}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    </motion.div>

                    {/* Primary CTA Link */}
                    <div className="flex flex-wrap items-center gap-4 pt-1">
                        <a
                            href="/templates"
                            className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white no-underline transition-colors"
                        >
                            Explore Templates &rarr;
                        </a>
                        <a
                            href="#how-it-works"
                            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white no-underline transition-colors"
                        >
                            <span>Scroll Workflow</span>
                            <ChevronDown className="w-3.5 h-3.5" />
                        </a>
                    </div>
                </div>

                {/* Right Columns: Open 3D Stage showcasing the Photorealistic Character & MacBook Pro */}
                <div className="lg:col-span-6 xl:col-span-7 pointer-events-none min-h-[260px] lg:min-h-[420px]" />
            </div>

            {/* Bottom Interactive Playback & 360° Angle Controller Bar */}
            <div className="relative z-20 max-w-6xl mx-auto w-full space-y-2 pointer-events-auto">
                {/* 360° Camera Angle Quick Presets (shown prominently in Explore 360° mode) */}
                {cameraMode === 'explore' && (
                    <div className="flex flex-wrap items-center justify-center gap-1.5 pb-1">
                        <span className="text-[10px] font-mono text-cyan-300 mr-1 uppercase tracking-wider flex items-center gap-1">
                            <RotateCw className="w-3 h-3" /> 360° Angles:
                        </span>
                        {ORBIT_PRESETS.map((preset) => (
                            <button
                                key={preset.label}
                                onClick={() => handlePresetClick(preset)}
                                className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-black/75 border border-cyan-500/30 text-cyan-200 hover:bg-cyan-500/20 hover:text-white transition-colors cursor-pointer"
                            >
                                {preset.label}
                            </button>
                        ))}
                    </div>
                )}

                {/* Redesigned Creative Studio Playback Controller Bar */}
                <div
                    className="rounded-2xl px-4 py-3 backdrop-blur-2xl border shadow-2xl space-y-2.5 transition-all duration-300"
                    style={{
                        background: 'linear-gradient(135deg, rgba(10, 14, 28, 0.90) 0%, rgba(14, 18, 36, 0.88) 100%)',
                        borderColor: isPlaying ? 'rgba(59, 130, 246, 0.35)' : 'rgba(255, 255, 255, 0.14)',
                        boxShadow: isPlaying
                            ? '0 20px 50px rgba(0, 0, 0, 0.7), 0 0 32px rgba(37, 99, 235, 0.14)'
                            : '0 20px 50px rgba(0, 0, 0, 0.7)'
                    }}
                >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        {/* Circular SVG Progress Play / Pause Button + Status Indicator */}
                        <div className="flex items-center gap-3">
                            <button
                                id="hero-play-pause-btn"
                                onClick={() => setIsPlaying((prev) => !prev)}
                                className="relative w-11 h-11 rounded-full flex items-center justify-center group/pp cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
                                title={isPlaying ? 'Pause Cinematic Experience' : 'Resume Cinematic Experience'}
                                aria-label={isPlaying ? 'Pause' : 'Play'}
                            >
                                {/* Circular Animated Progress Track */}
                                <svg className="absolute inset-0 w-11 h-11 -rotate-90 pointer-events-none" viewBox="0 0 44 44">
                                    <circle
                                        cx="22"
                                        cy="22"
                                        r="19"
                                        fill="rgba(15, 23, 42, 0.85)"
                                        stroke="rgba(148, 163, 184, 0.18)"
                                        strokeWidth="2.5"
                                    />
                                    <circle
                                        ref={circleProgressRef}
                                        cx="22"
                                        cy="22"
                                        r="19"
                                        fill="none"
                                        stroke={isPlaying ? '#3b82f6' : '#f59e0b'}
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                        strokeDasharray={2 * Math.PI * 19}
                                        strokeDashoffset={2 * Math.PI * 19}
                                        className="transition-[stroke-dashoffset] duration-150 ease-linear"
                                    />
                                </svg>
                                <span
                                    className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                                        isPlaying
                                            ? 'bg-blue-600/20 text-blue-300 group-hover/pp:bg-blue-600 group-hover/pp:text-white'
                                            : 'bg-amber-500/20 text-amber-300 group-hover/pp:bg-amber-500 group-hover/pp:text-black'
                                    }`}
                                >
                                    {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
                                </span>
                            </button>

                            {/* Playback State & Current Scene Label */}
                            <div className="text-left leading-tight">
                                <div className="flex items-center gap-1.5">
                                    {isPlaying ? (
                                        <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
                                            <span className="w-[2px] bg-blue-400 rounded-full animate-pulse h-2" />
                                            <span className="w-[2px] bg-cyan-400 rounded-full animate-pulse h-3" style={{ animationDelay: '150ms' }} />
                                            <span className="w-[2px] bg-blue-400 rounded-full animate-pulse h-1.5" style={{ animationDelay: '300ms' }} />
                                        </span>
                                    ) : (
                                        <span className="w-2 h-2 rounded-full bg-amber-400" />
                                    )}
                                    <span className={`text-[10px] font-mono font-bold tracking-widest uppercase ${
                                        isPlaying ? 'text-blue-300' : 'text-amber-300'
                                    }`}>
                                        {isPlaying ? 'PLAYING' : 'PAUSED'}
                                    </span>
                                </div>
                                <div className="text-[11px] font-mono text-slate-300 hidden sm:block truncate max-w-[140px]">
                                    {CHAPTERS[activeChapterIdx]?.label}
                                </div>
                            </div>
                        </div>

                        {/* Interactive 6-Shot Storytelling Chapters */}
                        <div className="flex flex-wrap items-center gap-1.5 flex-1 justify-center">
                            {CHAPTERS.map((ch, idx) => {
                                const isActive = idx === activeChapterIdx;
                                return (
                                    <button
                                        key={ch.id}
                                        onClick={() => handleSelectChapter(ch.progress)}
                                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold transition-all duration-200 cursor-pointer ${
                                            isActive
                                                ? 'bg-blue-600/90 text-white shadow-md shadow-blue-600/35 border border-blue-400/40'
                                                : 'bg-white/[0.04] text-slate-400 border border-transparent hover:text-white hover:bg-white/[0.08] hover:border-white/10'
                                        }`}
                                    >
                                        <span className="hidden md:inline">{ch.label}</span>
                                        <span className="md:hidden">{ch.short}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Precision Percentage Readout */}
                        <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-white/10">
                            <span ref={percentTextRef} className="text-xs font-mono font-bold text-blue-200 tabular-nums w-9 text-right">
                                0%
                            </span>
                        </div>
                    </div>

                    {/* Sleek Interactive Scrubbing Timeline Track */}
                    <div className="relative h-2 flex items-center group/track">
                        <div className="absolute inset-x-0 h-1 rounded-full bg-slate-800/90 overflow-hidden">
                            <div
                                ref={progressBarRef}
                                className="h-full rounded-full transition-all duration-75"
                                style={{
                                    width: '0%',
                                    background: isPlaying
                                        ? 'linear-gradient(90deg, #2563eb 0%, #60a5fa 60%, #38bdf8 100%)'
                                        : 'linear-gradient(90deg, #d97706 0%, #fbbf24 100%)',
                                    boxShadow: isPlaying ? '0 0 12px rgba(59, 130, 246, 0.7)' : 'none'
                                }}
                            />
                        </div>
                        <input
                            ref={scrubberInputRef}
                            aria-label="Timeline scrubber"
                            type="range"
                            min={0}
                            max={1}
                            step={0.005}
                            defaultValue={0}
                            onChange={(e) => handleSelectChapter(parseFloat(e.target.value))}
                            className="relative z-10 w-full h-3 opacity-0 cursor-pointer"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
