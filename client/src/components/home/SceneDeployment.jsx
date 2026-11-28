import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Rocket, Globe, ShieldCheck, CheckCircle2, Copy, ExternalLink, Server, Cpu, HardDrive } from 'lucide-react';
import toast from 'react-hot-toast';

const DEPLOY_STEPS = [
    { label: 'Container Build & Tree Shaking', status: 'done', detail: 'Vite production assets minified & chunked (100%)' },
    { label: 'Load-Balanced Cluster Ingestion', status: 'done', detail: 'Distributed to 3x Docker worker nodes with least_conn routing' },
    { label: 'Automated SSL & HTTP/2 TLSv1.3', status: 'done', detail: 'Valid Let\'s Encrypt certificate generated & bound' },
    { label: 'Edge Propagation & Telemetry Hook', status: 'done', detail: 'Live metrics stream connected to Prometheus & Grafana' }
];

export default function SceneDeployment() {
    const [deployProgress, setDeployProgress] = useState(100);
    const [copied, setCopied] = useState(false);
    const liveUrl = 'https://code2cloud.online/site/nexus-ai';

    const handleCopy = () => {
        navigator.clipboard.writeText(liveUrl);
        setCopied(true);
        toast.success('Live URL copied to clipboard!');
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <section className="relative py-32 px-4 md:px-8 max-w-7xl mx-auto" id="deployment">
            {/* Header */}
            <div className="text-center max-w-3xl mx-auto mb-20">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-semibold mb-4">
                    <span>SCENE 04 &bull; INSTANT CLOUD LAUNCH</span>
                </div>
                <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight mb-6">
                    Create. Customize.{' '}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
                        Deploy.
                    </span>
                </h2>
                <p className="text-base sm:text-xl text-slate-300 font-normal leading-relaxed">
                    No complicated DevOps pipelines, no manual server configuration. One click packages your code, spins up isolated container replicas, binds an SSL certificate, and delivers a live global URL in under 5 seconds.
                </p>
            </div>

            {/* Deployment Orchestration Cockpit */}
            <div className="max-w-4xl mx-auto rounded-3xl overflow-hidden border backdrop-blur-2xl text-left shadow-2xl relative"
                style={{
                    background: 'linear-gradient(180deg, #0d1222 0%, #060812 100%)',
                    borderColor: 'rgba(16, 185, 129, 0.4)',
                    boxShadow: '0 30px 80px rgba(0,0,0,0.8), 0 0 50px rgba(16,185,129,0.2)'
                }}
            >
                {/* Header */}
                <div className="px-6 py-4 bg-[#0a0e1c] border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                            <Rocket className="w-4 h-4" />
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-white">Cluster Deployment Pipeline</h4>
                            <p className="text-[11px] font-mono text-slate-400">Target: AWS t3.small &bull; 3x Load Balanced Cluster</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                            PRODUCTION DEPLOYED
                        </span>
                    </div>
                </div>

                <div className="p-6 md:p-10 space-y-8">
                    {/* Progress Bar & Telemetry Status */}
                    <div className="space-y-3">
                        <div className="flex justify-between items-center text-xs font-mono">
                            <span className="text-slate-300">Deployment Progress</span>
                            <span className="text-emerald-400 font-bold">{deployProgress}% COMPLETE</span>
                        </div>
                        <div className="w-full h-3 rounded-full bg-black/60 overflow-hidden p-0.5 border border-white/10">
                            <motion.div
                                initial={{ width: '0%' }}
                                animate={{ width: '100%' }}
                                transition={{ duration: 1.5, ease: 'easeOut' }}
                                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 shadow-lg shadow-emerald-500/50"
                            />
                        </div>
                    </div>

                    {/* Step Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {DEPLOY_STEPS.map((step, idx) => (
                            <div
                                key={idx}
                                className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 flex items-start gap-3"
                            >
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                <div className="text-xs">
                                    <div className="font-semibold text-white mb-0.5">{step.label}</div>
                                    <div className="text-slate-400 text-[11px] leading-relaxed">{step.detail}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Live URL Pill Banner */}
                    <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-teal-950/30 to-black/60 border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3 w-full sm:w-auto">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-300 shrink-0">
                                <Globe className="w-5 h-5" />
                            </div>
                            <div className="truncate">
                                <div className="text-[10px] font-mono text-emerald-300 uppercase tracking-wider font-bold">
                                    LIVE PUBLIC ENDPOINT
                                </div>
                                <div className="text-sm sm:text-base font-mono font-bold text-white truncate">
                                    {liveUrl}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                            <button
                                onClick={handleCopy}
                                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                                <Copy className="w-3.5 h-3.5" />
                                <span>{copied ? 'Copied!' : 'Copy Link'}</span>
                            </button>
                            <a
                                href={liveUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer no-underline"
                            >
                                <span>Visit Live</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
