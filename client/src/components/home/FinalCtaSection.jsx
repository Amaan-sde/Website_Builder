import { motion } from 'motion/react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function FinalCtaSection({ onOpenLogin }) {
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleAction = () => {
        if (user) {
            navigate('/dashboard');
        } else {
            onOpenLogin();
        }
    };

    return (
        <section className="relative py-36 px-4 md:px-8 overflow-hidden">
            {/* Ambient Nebula Flare */}
            <div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full pointer-events-none opacity-30"
                style={{
                    background: 'radial-gradient(circle, rgba(99, 102, 241, 0.6) 0%, rgba(168, 85, 247, 0.3) 40%, transparent 70%)',
                    filter: 'blur(80px)'
                }}
            />

            <div className="relative z-10 max-w-5xl mx-auto rounded-3xl p-10 sm:p-16 text-center border backdrop-blur-2xl overflow-hidden"
                style={{
                    background: 'linear-gradient(180deg, rgba(16, 18, 38, 0.95) 0%, rgba(8, 9, 20, 0.98) 100%)',
                    borderColor: 'rgba(129, 140, 248, 0.35)',
                    boxShadow: '0 30px 90px rgba(0, 0, 0, 0.8), 0 0 60px rgba(99, 102, 241, 0.2)'
                }}
            >
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-mono font-semibold mb-6">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    <span>LAUNCH YOUR VISION TODAY</span>
                </div>

                <h2 className="text-4xl sm:text-6xl md:text-7xl font-black text-white tracking-tight leading-[1.08] mb-6 max-w-3xl mx-auto">
                    Your Next Website <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-cyan-300">
                        Starts Here.
                    </span>
                </h2>

                <p className="text-base sm:text-xl text-slate-300 max-w-xl mx-auto mb-10 leading-relaxed font-normal">
                    Experience the unprecedented fusion of conversational AI generation and pixel-perfect visual editing. Free to start.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <button
                        id="final-cta-btn"
                        onClick={handleAction}
                        className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:brightness-110 text-white font-bold text-sm tracking-wide flex items-center justify-center gap-2.5 shadow-2xl shadow-indigo-600/40 transition-all cursor-pointer"
                    >
                        <span>{user ? 'Open Your Dashboard' : 'Start Building Free'}</span>
                        <ArrowRight className="w-4 h-4" />
                    </button>
                    <a
                        href="/templates"
                        className="w-full sm:w-auto px-6 py-4 rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold text-sm border border-white/10 transition-colors flex items-center justify-center gap-2 no-underline cursor-pointer"
                    >
                        <span>Explore 3D Templates</span>
                        <span>&rarr;</span>
                    </a>
                </div>

                <div className="mt-8 flex items-center justify-center gap-6 text-xs text-slate-400">
                    <span>✓ No Credit Card Required</span>
                    <span>✓ 10 Free Generations</span>
                    <span>✓ Export Production Code</span>
                </div>
            </div>

            {/* Footer */}
            <footer className="mt-24 pt-10 border-t border-white/10 max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-slate-400">
                <div className="flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">
                        C
                    </div>
                    <span className="font-bold text-white tracking-tight">Code2Cloud</span>
                    <span>&bull;</span>
                    <span>Powered by Gemini AI & Three.js</span>
                </div>

                <div className="flex gap-6">
                    <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
                    <a href="#visual-editor" className="hover:text-white transition-colors">Visual Editor</a>
                    <a href="/templates" className="hover:text-white transition-colors">Templates</a>
                    <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
                    <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
                </div>

                <div>
                    &copy; {new Date().getFullYear()} Code2Cloud. All rights reserved.
                </div>
            </footer>
        </section>
    );
}
