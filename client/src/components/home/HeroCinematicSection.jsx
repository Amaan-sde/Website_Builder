import { useState, useEffect, useCallback } from 'react';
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
    { label: 'Front', pos: [1.68, 0.42, 0.26], target: [-0.24, -0.08, 0.02] },
    { label: 'Shoulder', pos: [0.76, 0.46, -1.28], target: [-0.16, -0.06, 0.12] },
    { label: 'Left Side', pos: [1.95, 0.38, -0.15], target: [0.0, -0.08, -0.05] },
    { label: 'Back', pos: [0.0, 0.52, -1.95], target: [0.0, -0.08, 0.05] },
    { label: 'Right Side', pos: [-1.95, 0.38, -0.15], target: [0.0, -0.08, -0.05] }
];

export default function HeroCinematicSection({ onOpenLogin }) {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [promptText, setPromptText] = useState('');
    const [suggestionIndex, setSuggestionIndex] = useState(0);

    // 3D Playback & Camera Control State
    const [cameraMode, setCameraMode] = useState('cinematic'); // 'cinematic' | 'explore'
    const [isPlaying, setIsPlaying] = useState(true);
    const [movieProgress, setMovieProgress] = useState(0);
    const [seekCommand, setSeekCommand] = useState(null);
    const [orbitPresetCommand, setOrbitPresetCommand] = useState(null);
    const [zoomCommand, setZoomCommand] = useState(null);

    // Rotate placeholder prompt hint
    useEffect(() => {
        const interval = setInterval(() => {
            setSuggestionIndex((i) => (i + 1) % PROMPT_SUGGESTIONS.length);
        }, 4800);
        return () => clearInterval(interval);
    }, []);

    const handleProgressChange = useCallback((p) => {
        setMovieProgress(p);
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
        setSeekCommand({ progress, ts: Date.now() });
        setMovieProgress(progress);
    };

    const handlePresetClick = (preset) => {
        setCameraMode('explore');
        setOrbitPresetCommand({ ...preset, ts: Date.now() });
    };

    // Determine currently active chapter highlight based on continuous progress
    const currentChapterIdx = CHAPTERS.reduce((bestIdx, ch, idx) => {
        return movieProgress >= ch.progress - 0.04 ? idx : bestIdx;
    }, 0);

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
            />

            {/* Soft Left Readability Vignette Only — leaves Right & Center 3D Character completely vivid */}
            <div className="absolute inset-y-0 left-0 w-full lg:w-[50%] pointer-events-none z-10 bg-gradient-to-r from-[#05050c]/88 via-[#05050c]/45 to-transparent" />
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
                <div className="lg:col-span-6 xl:col-span-5 text-left space-y-5 pointer-events-auto">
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

                {/* Unified Play / Pause + 6-Shot Timeline Deck */}
                <div
                    className="rounded-2xl p-2.5 backdrop-blur-2xl border shadow-2xl space-y-2"
                    style={{
                        background: 'rgba(10, 12, 24, 0.90)',
                        borderColor: 'rgba(255, 255, 255, 0.12)'
                    }}
                >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        {/* Genuine Play / Pause Control */}
                        <button
                            id="hero-play-pause-btn"
                            onClick={() => setIsPlaying((prev) => !prev)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                                isPlaying
                                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 hover:bg-emerald-500/25'
                                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                            }`}
                        >
                            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                            <span>{isPlaying ? 'PAUSE' : 'PLAY'}</span>
                        </button>

                        {/* 6-Shot Storytelling Chapters */}
                        <div className="flex flex-wrap items-center gap-1 flex-1 justify-center">
                            {CHAPTERS.map((ch, idx) => {
                                const isActive = idx === currentChapterIdx;
                                return (
                                    <button
                                        key={ch.id}
                                        onClick={() => handleSelectChapter(ch.progress)}
                                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold transition-all cursor-pointer ${
                                            isActive
                                                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                                                : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                                        }`}
                                    >
                                        <span className="hidden md:inline">{ch.label}</span>
                                        <span className="md:hidden">{ch.short}</span>
                                    </button>
                                );
                            })}
                        </div>

                        <span className="text-[11px] font-mono text-slate-400 hidden sm:inline pr-2">
                            {Math.round(movieProgress * 100)}%
                        </span>
                    </div>

                    {/* Interactive Movie Scrubber Track */}
                    <div className="px-1 flex items-center gap-2">
                        <input
                            aria-label="Timeline scrubber"
                            type="range"
                            min={0}
                            max={1}
                            step={0.005}
                            value={movieProgress}
                            onChange={(e) => handleSelectChapter(parseFloat(e.target.value))}
                            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
