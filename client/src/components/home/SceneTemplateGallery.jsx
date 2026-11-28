import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExternalLink, Sparkles, Eye, ArrowRight, Laptop, Smartphone, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TEMPLATES = [
    {
        id: 'saas',
        category: 'SaaS Platform',
        title: 'Hyperion AI Telemetry',
        tagline: 'Distributed cluster metrics & neural workflow engine',
        badge: 'Enterprise Tier',
        color: '#6366f1',
        preview: {
            headline: 'Cluster Observability Fabric',
            sub: 'Sub-millisecond trace latency with automated anomaly triage',
            stats: [{ label: 'QPS', val: '124,000' }, { label: 'P99', val: '1.2ms' }, { label: 'UPTIME', val: '99.99%' }]
        }
    },
    {
        id: 'ecommerce',
        category: 'E-Commerce',
        title: 'Vanguard Streetwear & Drops',
        tagline: 'Spatial 3D product showcase with instant checkout',
        badge: 'Luxury Retail',
        color: '#ec4899',
        preview: {
            headline: 'Archive 2026 Season 04',
            sub: 'Limited edition technical outerwear engineered in Tokyo',
            stats: [{ label: 'ITEMS', val: '12 DROPS' }, { label: 'CART', val: 'ONE-CLICK' }, { label: 'GLOBAL', val: 'EXPRESS' }]
        }
    },
    {
        id: 'portfolio',
        category: 'Creative Portfolio',
        title: 'Studio Kuro // Art Direction',
        tagline: 'Minimalist typography, interactive case studies & WebGL',
        badge: 'Award Winner',
        color: '#f59e0b',
        preview: {
            headline: 'Spatial Computing & Interaction',
            sub: 'Crafting brand architectures for Fortune 50 robotics labs',
            stats: [{ label: 'PROJECTS', val: '38 AWARDS' }, { label: 'CLIENTS', val: 'GLOBAL' }, { label: 'YEAR', val: '2026' }]
        }
    },
    {
        id: 'agency',
        category: 'Digital Agency',
        title: 'Apex Kinetic Engineering',
        tagline: 'High-octane commercial studio with 3D client showcases',
        badge: 'High Performance',
        color: '#06b6d4',
        preview: {
            headline: 'Next-Gen Brand Engineering',
            sub: 'Transforming legacy enterprises into market leaders',
            stats: [{ label: 'DELIVERY', val: '2 WEEKS' }, { label: 'ROI', val: '340%' }, { label: 'PARTNERS', val: 'TIER-1' }]
        }
    },
    {
        id: 'fintech',
        category: 'Web3 & Fintech',
        title: 'Omni Liquidity Protocol',
        tagline: 'Algorithmic yield routing with multi-chain bridges',
        badge: 'Institutional',
        color: '#10b981',
        preview: {
            headline: 'Autonomous Capital Efficiency',
            sub: 'Decentralized liquidity aggregation across 14 networks',
            stats: [{ label: 'TVL', val: '$840M' }, { label: 'APR', val: '14.8%' }, { label: 'AUDIT', val: 'FORMAL' }]
        }
    }
];

export default function SceneTemplateGallery() {
    const [selectedIdx, setSelectedIdx] = useState(0);
    const navigate = useNavigate();

    const currentTemplate = TEMPLATES[selectedIdx];

    return (
        <section className="relative py-32 px-4 md:px-8 max-w-7xl mx-auto" id="templates">
            {/* Header */}
            <div className="text-center max-w-3xl mx-auto mb-20">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-semibold mb-4">
                    <span>SCENE 03 &bull; ARCHITECTURE SHOWCASE</span>
                </div>
                <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight mb-6">
                    Curated Architectures for Every <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-300">Industry</span>
                </h2>
                <p className="text-base sm:text-xl text-slate-300 font-normal leading-relaxed">
                    Start from pristine foundations designed by award-winning creative directors. Each template is fully editable visually and through conversational AI prompts.
                </p>
            </div>

            {/* Template Category Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 mb-14">
                {TEMPLATES.map((tpl, i) => {
                    const isSelected = i === selectedIdx;
                    return (
                        <button
                            key={tpl.id}
                            onClick={() => setSelectedIdx(i)}
                            className={`px-5 py-2.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-300 cursor-pointer ${
                                isSelected
                                    ? 'bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-lg shadow-cyan-500/25 scale-105'
                                    : 'bg-white/[0.03] border border-white/10 text-slate-300 hover:text-white hover:border-white/25'
                            }`}
                        >
                            {tpl.category}
                        </button>
                    );
                })}
            </div>

            {/* 3D Perspective Floating Browser Stage */}
            <div className="relative max-w-5xl mx-auto" style={{ perspective: 1200 }}>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentTemplate.id}
                        initial={{ opacity: 0, y: 30, rotateX: 6, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -30, rotateX: -6, scale: 0.96 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="rounded-2xl overflow-hidden border backdrop-blur-2xl text-left shadow-2xl"
                        style={{
                            background: 'linear-gradient(180deg, #101328 0%, #080918 100%)',
                            borderColor: `${currentTemplate.color}55`,
                            boxShadow: `0 30px 80px rgba(0,0,0,0.8), 0 0 50px ${currentTemplate.color}25`
                        }}
                    >
                        {/* Browser Chrome Header */}
                        <div className="px-5 py-3.5 bg-[#0b0d1e] border-b border-white/10 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-red-500/80" />
                                <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                            </div>
                            <div className="text-xs font-mono text-slate-300 px-4 py-1 rounded-md bg-[#05060f] border border-white/10 flex items-center gap-2">
                                <span style={{ color: currentTemplate.color }}>✦</span>
                                <span>code2cloud.online/templates/{currentTemplate.id}</span>
                            </div>
                            <span
                                className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded border"
                                style={{
                                    background: `${currentTemplate.color}20`,
                                    borderColor: `${currentTemplate.color}40`,
                                    color: currentTemplate.color
                                }}
                            >
                                {currentTemplate.badge}
                            </span>
                        </div>

                        {/* Interactive Template Preview Body */}
                        <div className="p-8 md:p-12 space-y-8 bg-gradient-to-b from-[#0e1124] to-[#070814] relative overflow-hidden">
                            <div className="max-w-2xl space-y-4">
                                <div className="text-xs font-mono font-bold tracking-widest uppercase" style={{ color: currentTemplate.color }}>
                                    {currentTemplate.category} &bull; FULL STACK ARCHITECTURE
                                </div>
                                <h3 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                                    {currentTemplate.preview.headline}
                                </h3>
                                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                                    {currentTemplate.preview.sub}
                                </p>
                                <div className="flex flex-wrap gap-4 pt-3">
                                    <button
                                        onClick={() => navigate('/templates')}
                                        className="px-6 py-3 rounded-xl text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg hover:brightness-110 transition-all cursor-pointer"
                                        style={{ background: currentTemplate.color }}
                                    >
                                        <span>Use This Template</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => navigate('/templates')}
                                        className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold text-xs tracking-wider border border-white/10 transition-colors flex items-center gap-2 cursor-pointer"
                                    >
                                        <Eye className="w-4 h-4" />
                                        <span>Live Interactive Preview</span>
                                    </button>
                                </div>
                            </div>

                            {/* Live Stats Bento */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-white/10">
                                {currentTemplate.preview.stats.map((stat, si) => (
                                    <div key={si} className="p-4 rounded-xl bg-white/[0.02] border border-white/10">
                                        <div className="text-xs font-mono text-slate-400">{stat.label}</div>
                                        <div className="text-xl font-bold text-white mt-1">{stat.val}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </section>
    );
}
