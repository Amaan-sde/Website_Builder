import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { initiateRazorpayCheckout } from '../../utils/razorpay';

const PLANS = [
    {
        id: 'free',
        name: 'Starter Developer',
        priceMonthly: '₹0',
        priceAnnual: '₹0',
        period: 'forever free',
        desc: 'Ideal for indie hackers, students, and testing platform capabilities.',
        features: [
            '10 AI generations / month',
            '3 active deployed projects',
            'All 24+ curated templates',
            'Full visual WYSIWYG editor',
            'Snapshot version rollback',
            'Standard community support'
        ],
        cta: 'Get Started Free',
        highlighted: false
    },
    {
        id: 'pro',
        name: 'Professional Studio',
        priceMonthly: '₹799',
        priceAnnual: '₹649',
        period: '/ month',
        desc: 'Engineered for freelancers, consultants, and digital creators shipping client work.',
        features: [
            '500 AI generations / month',
            'Unlimited active projects',
            'Priority Gemini 2.0 queue',
            '1-Click automated SSL cloud deployment',
            'Clean source export (HTML, CSS, JS)',
            'GitHub direct repository sync',
            'Custom domain binding'
        ],
        cta: 'Start Pro Studio',
        highlighted: true
    },
    {
        id: 'enterprise',
        name: 'Agency & Enterprise',
        priceMonthly: '₹2,499',
        priceAnnual: '₹1,999',
        period: '/ month',
        desc: 'For high-velocity design agencies, software teams, and venture studios.',
        features: [
            '2,500 AI generations / month',
            'Dedicated load-balanced containers',
            'Multi-tenant team workspaces',
            'White-label client preview portals',
            'Custom design system tokens',
            'REST API & Webhook triggers',
            'Dedicated 99.9% uptime SLA'
        ],
        cta: 'Upgrade to Enterprise',
        highlighted: false
    }
];

export default function PricingSection({ onOpenLogin }) {
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();
    const [isAnnual, setIsAnnual] = useState(false);
    const [loadingPlan, setLoadingPlan] = useState(null);

    const handlePlanAction = async (plan) => {
        if (!user) {
            onOpenLogin();
            return;
        }

        if (plan.id === 'free') {
            if (user.plan === 'free') {
                navigate('/dashboard');
            } else {
                toast('You are currently on an upgraded plan');
            }
            return;
        }

        try {
            setLoadingPlan(plan.id);
            const result = await initiateRazorpayCheckout({
                planId: plan.id,
                billingCycle: isAnnual ? 'annual' : 'monthly',
                user
            });

            toast.success(result.message || `Upgraded to ${plan.name}!`);
            if (updateUser && result.user) {
                updateUser(result.user);
            }
        } catch (err) {
            if (err.message && !err.message.includes('cancelled')) {
                toast.error(err.message || 'Payment failed');
            }
        } finally {
            setLoadingPlan(null);
        }
    };

    return (
        <section className="relative py-32 px-4 md:px-8 max-w-7xl mx-auto" id="pricing">
            <div className="text-center max-w-3xl mx-auto mb-16">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-mono font-semibold mb-4">
                    <span>TRANSPARENT PRICING</span>
                </div>
                <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight mb-6">
                    Start Free. Scale to <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-300">Millions.</span>
                </h2>
                <p className="text-base sm:text-xl text-slate-300 font-normal leading-relaxed mb-8">
                    Predictable pricing with zero hidden egress fees or platform lock-in. Upgrade as your traffic grows.
                </p>

                {/* Annual / Monthly Toggle */}
                <div className="inline-flex items-center gap-3 p-1.5 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-xl">
                    <button
                        onClick={() => setIsAnnual(false)}
                        className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                            !isAnnual ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        Monthly Billing
                    </button>
                    <button
                        onClick={() => setIsAnnual(true)}
                        className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                            isAnnual ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <span>Annual Billing</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                            SAVE 20%
                        </span>
                    </button>
                </div>
            </div>

            {/* Pricing Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
                {PLANS.map((plan, idx) => (
                    <div
                        key={idx}
                        className={`rounded-3xl p-8 backdrop-blur-2xl border flex flex-col justify-between transition-all duration-300 relative text-left ${
                            plan.highlighted
                                ? 'bg-[#0f1228] border-indigo-500 shadow-2xl shadow-indigo-500/20 lg:-translate-y-2'
                                : 'bg-[#0b0d1e]/80 border-white/10 hover:border-white/20'
                        }`}
                    >
                        {plan.highlighted && (
                            <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-[11px] font-bold text-white uppercase tracking-wider shadow-lg">
                                Most Popular Choice
                            </div>
                        )}

                        <div>
                            <div className="mb-6">
                                <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                                <p className="text-xs text-slate-400 leading-relaxed min-h-[36px]">{plan.desc}</p>
                            </div>

                            <div className="flex items-baseline gap-2 mb-8 pb-6 border-b border-white/10">
                                <span className="text-4xl sm:text-5xl font-black text-white">
                                    {isAnnual ? plan.priceAnnual : plan.priceMonthly}
                                </span>
                                <span className="text-xs font-mono text-slate-400">{plan.period}</span>
                            </div>

                            <ul className="space-y-3.5 mb-8">
                                {plan.features.map((feat, fi) => (
                                    <li key={fi} className="flex items-start gap-3 text-xs text-slate-300 leading-relaxed">
                                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                        <span>{feat}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <button
                            onClick={() => handlePlanAction(plan)}
                            disabled={loadingPlan === plan.id}
                            className={`w-full py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                                plan.highlighted
                                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 text-white shadow-lg shadow-indigo-600/30'
                                    : 'bg-white/5 hover:bg-white/10 text-white border border-white/10'
                            } ${loadingPlan === plan.id ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {loadingPlan === plan.id ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Initiating Checkout...</span>
                                </>
                            ) : (
                                <>
                                    <span>{plan.cta}</span>
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </div>
                ))}
            </div>
        </section>
    );
}
