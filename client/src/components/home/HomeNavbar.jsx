import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../contexts/AuthContext';
import { Sparkles, ArrowRight, Menu, X, LayoutDashboard, User } from 'lucide-react';

export default function HomeNavbar({ onOpenLogin }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navItems = [
        { label: 'AI Synthesis', href: '#how-it-works' },
        { label: 'Visual Editor', href: '#visual-editor' },
        { label: 'Templates', href: '/templates', isRouter: true },
        { label: 'Deployment', href: '#deployment' },
        { label: 'Pricing', href: '#pricing' }
    ];

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
                scrolled
                    ? 'py-3 bg-[#080916]/85 backdrop-blur-2xl border-b border-white/10 shadow-2xl'
                    : 'py-5 bg-transparent'
            }`}
        >
            <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between">
                {/* Brand Logo */}
                <Link to="/" className="flex items-center gap-2.5 no-underline group cursor-pointer">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center text-white font-black text-sm shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform">
                        C
                    </div>
                    <span className="text-lg font-bold tracking-tight text-white">
                        Code2<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-300">Cloud</span>
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-400/25 hidden sm:inline">
                        AI OS
                    </span>
                </Link>

                {/* Desktop Nav Links */}
                <nav className="hidden lg:flex items-center gap-1 rounded-full px-4 py-1.5 bg-white/[0.03] border border-white/10 backdrop-blur-xl">
                    {navItems.map((item, idx) => (
                        item.isRouter ? (
                            <Link
                                key={idx}
                                to={item.href}
                                className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all no-underline"
                            >
                                {item.label}
                            </Link>
                        ) : (
                            <a
                                key={idx}
                                href={item.href}
                                className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all no-underline"
                            >
                                {item.label}
                            </a>
                        )
                    ))}
                </nav>

                {/* Right Side CTA */}
                <div className="hidden sm:flex items-center gap-3">
                    {user ? (
                        <button
                            id="nav-dashboard-btn"
                            onClick={() => navigate('/dashboard')}
                            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
                        >
                            <LayoutDashboard className="w-3.5 h-3.5" />
                            <span>Dashboard</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    ) : (
                        <>
                            <button
                                onClick={onOpenLogin}
                                className="px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
                            >
                                Sign In
                            </button>
                            <button
                                id="nav-get-started-btn"
                                onClick={onOpenLogin}
                                className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-indigo-600/25 transition-all cursor-pointer"
                            >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Get Started</span>
                            </button>
                        </>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button
                    onClick={() => setMobileMenuOpen(prev => !prev)}
                    className="lg:hidden p-2 rounded-lg bg-white/5 border border-white/10 text-white"
                >
                    {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </div>

            {/* Mobile Menu Dropdown */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="lg:hidden bg-[#0a0c1a] border-b border-white/10 px-6 py-6 space-y-4"
                    >
                        {navItems.map((item, idx) => (
                            item.isRouter ? (
                                <Link
                                    key={idx}
                                    to={item.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="block text-sm font-semibold text-slate-200 no-underline py-1"
                                >
                                    {item.label}
                                </Link>
                            ) : (
                                <a
                                    key={idx}
                                    href={item.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="block text-sm font-semibold text-slate-200 no-underline py-1"
                                >
                                    {item.label}
                                </a>
                            )
                        ))}
                        <div className="pt-4 border-t border-white/10 flex flex-col gap-2">
                            {user ? (
                                <button
                                    onClick={() => { setMobileMenuOpen(false); navigate('/dashboard'); }}
                                    className="w-full py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-bold"
                                >
                                    Open Dashboard
                                </button>
                            ) : (
                                <button
                                    onClick={() => { setMobileMenuOpen(false); onOpenLogin(); }}
                                    className="w-full py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-bold"
                                >
                                    Sign In / Get Started
                                </button>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
