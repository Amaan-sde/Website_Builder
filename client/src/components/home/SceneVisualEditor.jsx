import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MousePointer, Sliders, Palette, Type, Move, Check, Sparkles, Layers, ShieldCheck } from 'lucide-react';

const COLOR_PRESETS = [
    { name: 'Electric Amber', hex: '#f59e0b', ring: 'rgba(245, 158, 11, 0.4)' },
    { name: 'Cyber Indigo', hex: '#6366f1', ring: 'rgba(99, 102, 241, 0.4)' },
    { name: 'Emerald Pulse', hex: '#10b981', ring: 'rgba(16, 185, 129, 0.4)' },
    { name: 'Neon Rose', hex: '#f43f5e', ring: 'rgba(244, 63, 94, 0.4)' },
    { name: 'Glacier Cyan', hex: '#06b6d4', ring: 'rgba(6, 182, 212, 0.4)' }
];

export default function SceneVisualEditor() {
    // Interactive states for real-time visual editing demonstration
    const [selectedColor, setSelectedColor] = useState(COLOR_PRESETS[0]);
    const [borderRadius, setBorderRadius] = useState(12);
    const [paddingY, setPaddingY] = useState(12);
    const [paddingX, setPaddingX] = useState(28);
    const [buttonText, setButtonText] = useState('Explore Ecosystem');
    const [activeTab, setActiveTab] = useState('style'); // 'style' | 'type' | 'spacing'
    const [cursorHovering, setCursorHovering] = useState(true);

    // Auto-looping demonstration mode when untouched
    useEffect(() => {
        const interval = setInterval(() => {
            setSelectedColor(prev => {
                const nextIdx = (COLOR_PRESETS.findIndex(c => c.hex === prev.hex) + 1) % COLOR_PRESETS.length;
                return COLOR_PRESETS[nextIdx];
            });
        }, 3200);
        return () => clearInterval(interval);
    }, []);

    return (
        <section className="relative py-32 px-4 md:px-8 max-w-7xl mx-auto" id="visual-editor">
            {/* Section Header */}
            <div className="text-center max-w-3xl mx-auto mb-20">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-mono font-semibold mb-4">
                    <span>SCENE 02 &bull; THE CORE DIFFERENTIATOR</span>
                </div>
                <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight mb-6">
                    Full Visual Editing Control.{' '}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-amber-300">
                        No Re-Prompting Required.
                    </span>
                </h2>
                <p className="text-base sm:text-xl text-slate-300 font-normal leading-relaxed">
                    Unlike standard AI tools that force you into painful prompt-guessing loops, Code2Cloud gives you a professional visual editor. Click any element, tweak colors, typography, spacing, or drag components with pixel-perfect precision.
                </p>
            </div>

            {/* Interactive 3D Canvas + Visual Properties Studio */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Side: 3D Website Canvas with Live Inspected Element */}
                <div className="lg:col-span-7">
                    <div
                        className="rounded-2xl overflow-hidden border backdrop-blur-2xl text-left shadow-2xl relative"
                        style={{
                            background: 'linear-gradient(180deg, #111326 0%, #090a16 100%)',
                            borderColor: 'rgba(168, 85, 247, 0.4)',
                            boxShadow: '0 30px 80px rgba(0,0,0,0.7), 0 0 50px rgba(168,85,247,0.18)'
                        }}
                    >
                        {/* Chrome Header */}
                        <div className="px-4 py-3 bg-[#0d0f1e] border-b border-white/10 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-red-500/70" />
                                <span className="w-3 h-3 rounded-full bg-amber-500/70" />
                                <span className="w-3 h-3 rounded-full bg-emerald-500/70" />
                            </div>
                            <div className="text-xs font-mono text-purple-300 px-3 py-1 rounded bg-black/40 border border-white/5">
                                WYSIWYG Live Canvas &bull; Click to Inspect
                            </div>
                            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                INSPECTOR ON
                            </div>
                        </div>

                        {/* Interactive Canvas Body */}
                        <div className="p-6 md:p-10 bg-gradient-to-b from-[#0b0d1e] via-[#090b18] to-[#060710] space-y-8 relative">
                            {/* Website Mockup Navbar */}
                            <div className="flex items-center justify-between pb-4 border-b border-white/10">
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-md bg-purple-600 flex items-center justify-center font-bold text-white text-xs">
                                        N
                                    </div>
                                    <span className="text-sm font-bold text-white">NEXUS LABS</span>
                                </div>
                                <div className="hidden sm:flex gap-5 text-xs text-slate-400">
                                    <span>Products</span>
                                    <span>Solutions</span>
                                    <span>Enterprise</span>
                                </div>
                                <span className="text-xs px-3 py-1 rounded border border-white/10 text-white font-medium">
                                    Docs
                                </span>
                            </div>

                            {/* Hero Card with Inspected Target */}
                            <div className="rounded-xl p-6 sm:p-8 bg-white/[0.02] border border-white/10 relative">
                                <div className="max-w-lg space-y-4">
                                    <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                                        V3.0 RELEASE
                                    </span>
                                    <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                                        Synthesize Real-Time Neural Workflows
                                    </h3>
                                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                                        Deploy distributed transformer instances with automated memory optimization and instant failover guarantees.
                                    </p>

                                    {/* Inspected Target Button with Animated Selection Outline */}
                                    <div className="pt-4 relative inline-block">
                                        {/* Floating Selection Badge */}
                                        <div
                                            className="absolute -top-7 left-0 px-2 py-0.5 rounded text-[10px] font-mono font-bold text-white flex items-center gap-1 shadow-md z-30 transition-all duration-300"
                                            style={{ background: selectedColor.hex }}
                                        >
                                            <MousePointer className="w-3 h-3 fill-current" />
                                            <span>&lt;button.cta-primary&gt;</span>
                                        </div>

                                        {/* Highlighted Bounding Box */}
                                        <div
                                            className="absolute -inset-1 rounded-xl pointer-events-none transition-all duration-300"
                                            style={{
                                                border: `2px dashed ${selectedColor.hex}`,
                                                boxShadow: `0 0 16px ${selectedColor.ring}`
                                            }}
                                        />

                                        {/* The Target Button Being Adjusted in Real-Time */}
                                        <button
                                            id="interactive-demo-button"
                                            className="font-semibold text-white transition-all duration-200 cursor-pointer shadow-lg relative z-20 flex items-center gap-2"
                                            style={{
                                                background: selectedColor.hex,
                                                borderRadius: `${borderRadius}px`,
                                                paddingTop: `${paddingY}px`,
                                                paddingBottom: `${paddingY}px`,
                                                paddingLeft: `${paddingX}px`,
                                                paddingRight: `${paddingX}px`,
                                                boxShadow: `0 8px 24px ${selectedColor.ring}`
                                            }}
                                        >
                                            <span>{buttonText}</span>
                                            <span>&rarr;</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Supporting Bento Row */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                                    <div className="text-xs font-mono text-slate-400">BENCHMARK</div>
                                    <div className="text-lg font-bold text-white mt-1">4.2x Faster Latency</div>
                                </div>
                                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                                    <div className="text-xs font-mono text-slate-400">INTEGRATION</div>
                                    <div className="text-lg font-bold text-emerald-400 mt-1">Ready to Ship</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side: Interactive Visual Properties Toolbar */}
                <div className="lg:col-span-5">
                    <div
                        className="rounded-2xl p-6 backdrop-blur-2xl border text-left shadow-2xl space-y-6"
                        style={{
                            background: 'rgba(16, 18, 36, 0.95)',
                            borderColor: 'rgba(168, 85, 247, 0.4)',
                            boxShadow: '0 25px 60px rgba(0,0,0,0.6)'
                        }}
                    >
                        {/* Properties Header */}
                        <div className="flex items-center justify-between pb-3 border-b border-white/10">
                            <div className="flex items-center gap-2">
                                <Sliders className="w-5 h-5 text-purple-400" />
                                <span className="font-bold text-white text-sm">Visual Properties Panel</span>
                            </div>
                            <span className="text-[11px] font-mono text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded border border-purple-500/30">
                                LIVE SYNC
                            </span>
                        </div>

                        {/* Property Tabs */}
                        <div className="flex rounded-lg bg-black/40 p-1 border border-white/5 text-xs font-medium">
                            <button
                                onClick={() => setActiveTab('style')}
                                className={`flex-1 py-1.5 rounded-md transition-all flex items-center justify-center gap-1.5 ${
                                    activeTab === 'style' ? 'bg-purple-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                                }`}
                            >
                                <Palette className="w-3.5 h-3.5" /> Color & Theme
                            </button>
                            <button
                                onClick={() => setActiveTab('spacing')}
                                className={`flex-1 py-1.5 rounded-md transition-all flex items-center justify-center gap-1.5 ${
                                    activeTab === 'spacing' ? 'bg-purple-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                                }`}
                            >
                                <Move className="w-3.5 h-3.5" /> Dimensions
                            </button>
                            <button
                                onClick={() => setActiveTab('type')}
                                className={`flex-1 py-1.5 rounded-md transition-all flex items-center justify-center gap-1.5 ${
                                    activeTab === 'type' ? 'bg-purple-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                                }`}
                            >
                                <Type className="w-3.5 h-3.5" /> Typography
                            </button>
                        </div>

                        {/* Interactive Color Swatches */}
                        {activeTab === 'style' && (
                            <div className="space-y-4">
                                <label className="text-xs font-mono text-slate-300 block">
                                    Primary Accent & Button Fill:
                                </label>
                                <div className="grid grid-cols-5 gap-2.5">
                                    {COLOR_PRESETS.map((color, idx) => {
                                        const isSelected = selectedColor.hex === color.hex;
                                        return (
                                            <button
                                                key={idx}
                                                onClick={() => setSelectedColor(color)}
                                                className={`h-11 rounded-xl transition-all flex items-center justify-center relative cursor-pointer ${
                                                    isSelected ? 'scale-105 ring-2 ring-white ring-offset-2 ring-offset-[#101224]' : 'hover:scale-95'
                                                }`}
                                                style={{ background: color.hex }}
                                                title={color.name}
                                            >
                                                {isSelected && <Check className="w-4 h-4 text-white drop-shadow" />}
                                            </button>
                                        );
                                    })}
                                </div>
                                <div className="flex justify-between items-center text-xs text-slate-400 pt-2 font-mono">
                                    <span>Active Color Token:</span>
                                    <span className="text-white font-bold" style={{ color: selectedColor.hex }}>
                                        {selectedColor.name} ({selectedColor.hex})
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Spacing & Dimension Controls */}
                        {activeTab === 'spacing' && (
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-xs text-slate-300 mb-1.5 font-mono">
                                        <span>Border Radius:</span>
                                        <span className="text-purple-300 font-bold">{borderRadius}px</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="32"
                                        value={borderRadius}
                                        onChange={(e) => setBorderRadius(Number(e.target.value))}
                                        className="w-full accent-purple-500 cursor-pointer"
                                    />
                                </div>

                                <div>
                                    <div className="flex justify-between text-xs text-slate-300 mb-1.5 font-mono">
                                        <span>Horizontal Padding:</span>
                                        <span className="text-purple-300 font-bold">{paddingX}px</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="16"
                                        max="48"
                                        value={paddingX}
                                        onChange={(e) => setPaddingX(Number(e.target.value))}
                                        className="w-full accent-purple-500 cursor-pointer"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Typography & Copy Controls */}
                        {activeTab === 'type' && (
                            <div className="space-y-4">
                                <label className="text-xs font-mono text-slate-300 block">
                                    Direct Button Label Edit:
                                </label>
                                <input
                                    type="text"
                                    value={buttonText}
                                    onChange={(e) => setButtonText(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-lg bg-black/40 border border-white/10 text-white text-sm outline-none focus:border-purple-500"
                                    placeholder="Enter CTA label..."
                                />
                                <div className="text-[11px] text-slate-400">
                                    Edit any text directly in place on the page without writing code or generating another full prompt.
                                </div>
                            </div>
                        )}

                        {/* Differentiator Callout Box */}
                        <div className="p-4 rounded-xl bg-purple-950/30 border border-purple-500/20 text-xs text-purple-200 leading-relaxed flex items-start gap-3">
                            <ShieldCheck className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                            <div>
                                <span className="font-bold text-white block mb-0.5">True Bidirectional Sync</span>
                                Visual tweaks immediately sync back to your source code. You always own clean, readable HTML & Tailwind CSS.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
