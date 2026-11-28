import { motion } from 'motion/react';
import { Cpu, MousePointer, Shield, History, Code, Smartphone, Rocket, Activity, Check } from 'lucide-react';

const BENTO_FEATURES = [
    {
        icon: Cpu,
        title: 'Structured Neural Synthesis',
        desc: 'Built with Gemini 2.0 Flash structured outputs. Produces valid, standards-compliant HTML, CSS, and JS with zero hallucinatory syntax errors.',
        badge: 'AI Core',
        span: 'col-span-1 md:col-span-2 lg:col-span-2'
    },
    {
        icon: MousePointer,
        title: 'True Visual WYSIWYG Editing',
        desc: 'Click on any element to modify typography, colors, padding, margins, or drag to reorder. No prompt guessing required.',
        badge: 'Differentiator',
        span: 'col-span-1 md:col-span-1 lg:col-span-1'
    },
    {
        icon: History,
        title: 'Instant Snapshot Versioning',
        desc: 'Every AI modification and visual edit generates an immutable snapshot. Revert to any state in one click with zero data loss.',
        badge: 'Zero Risk',
        span: 'col-span-1 md:col-span-1 lg:col-span-1'
    },
    {
        icon: Code,
        title: 'Full Code Ownership & Export',
        desc: 'Clean, unminified source code ready to download as a ZIP or push directly to GitHub. No proprietary lock-in ever.',
        badge: 'Developer Friendly',
        span: 'col-span-1 md:col-span-2 lg:col-span-2'
    },
    {
        icon: Activity,
        title: 'Production Cluster Telemetry',
        desc: 'Monitored 24/7 with Prometheus and Grafana over our 3-replica Docker load-balanced cluster with sub-50ms global latency.',
        badge: 'Enterprise Grade',
        span: 'col-span-1 md:col-span-3 lg:col-span-3'
    }
];

export default function FeatureMatrix() {
    return (
        <section className="relative py-32 px-4 md:px-8 max-w-7xl mx-auto" id="features">
            <div className="text-center max-w-3xl mx-auto mb-20">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-mono font-semibold mb-4">
                    <span>CAPABILITIES & ARCHITECTURE</span>
                </div>
                <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight mb-6">
                    Engineered for <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-cyan-300">Uncompromising Speed</span>
                </h2>
                <p className="text-base sm:text-xl text-slate-300 font-normal leading-relaxed">
                    Everything you need to turn abstract ideas into production software without touching complex build tooling.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {BENTO_FEATURES.map((feat, i) => {
                    const IconComponent = feat.icon;
                    return (
                        <div
                            key={i}
                            className={`rounded-2xl p-8 backdrop-blur-xl border transition-all duration-300 text-left hover:border-indigo-500/50 hover:-translate-y-1 ${feat.span}`}
                            style={{
                                background: 'rgba(15, 17, 34, 0.75)',
                                borderColor: 'rgba(255, 255, 255, 0.08)',
                                boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
                            }}
                        >
                            <div className="flex items-center justify-between mb-6">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                                    <IconComponent className="w-6 h-6" />
                                </div>
                                <span className="text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-300">
                                    {feat.badge}
                                </span>
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3 tracking-tight">
                                {feat.title}
                            </h3>
                            <p className="text-sm text-slate-300 leading-relaxed">
                                {feat.desc}
                            </p>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
