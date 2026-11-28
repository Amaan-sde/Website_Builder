import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
    {
        q: 'How does Code2Cloud differ from pure prompt generators like v0 or Bolt?',
        a: 'Pure prompt tools force you into guessing how to describe small layout or color tweaks with text, frequently breaking untouched sections. Code2Cloud provides a full visual WYSIWYG editor alongside AI generation. You can click any element, drag components, tweak colors, typography, and spacing with zero re-prompting.'
    },
    {
        q: 'Do I get access to real, editable source code?',
        a: 'Yes, 100%. Every project outputs clean, modern, standard HTML, CSS, and JavaScript. You can edit files directly in our built-in Monaco code editor, download everything as a ZIP, or push directly to GitHub.'
    },
    {
        q: 'How does the one-click deployment work under the hood?',
        a: 'When you click Deploy, our orchestration engine spins up isolated Docker container replicas on our AWS cluster, configures reverse-proxy load balancing, provisions an SSL certificate via Let\'s Encrypt, and delivers an instant live subdomain (e.g. https://code2cloud.online/site/your-project).'
    },
    {
        q: 'What happens if an AI change breaks my previous design?',
        a: 'Nothing is ever lost. Every generation and visual modification automatically takes an immutable version snapshot. You can preview and roll back to any past state in a single click.'
    },
    {
        q: 'Can I use generated websites for commercial client projects?',
        a: 'Yes. All generated code and assets are 100% owned by you with zero royalty fees. You can host them anywhere or deliver them to your freelance and agency clients without restrictions.'
    }
];

export default function FaqSection() {
    const [openIdx, setOpenIdx] = useState(0);

    return (
        <section className="relative py-32 px-4 md:px-8 max-w-4xl mx-auto" id="faq">
            <div className="text-center mb-16">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-mono font-semibold mb-4">
                    <span>FREQUENTLY ASKED QUESTIONS</span>
                </div>
                <h2 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-tight mb-4">
                    Everything You Need to Know
                </h2>
                <p className="text-base text-slate-300">
                    Answers to common questions about our platform, visual editing, and deployment.
                </p>
            </div>

            <div className="space-y-4 text-left">
                {FAQS.map((faq, i) => {
                    const isOpen = openIdx === i;
                    return (
                        <div
                            key={i}
                            onClick={() => setOpenIdx(isOpen ? null : i)}
                            className="rounded-2xl border p-6 backdrop-blur-xl transition-all duration-200 cursor-pointer"
                            style={{
                                background: isOpen ? 'rgba(18, 20, 42, 0.9)' : 'rgba(11, 13, 26, 0.65)',
                                borderColor: isOpen ? 'rgba(129, 140, 248, 0.4)' : 'rgba(255, 255, 255, 0.08)'
                            }}
                        >
                            <div className="flex justify-between items-center gap-4">
                                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                                    {faq.q}
                                </h3>
                                <div
                                    className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-slate-400 shrink-0 transition-transform duration-300"
                                    style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0)' }}
                                >
                                    <ChevronDown className="w-4 h-4" />
                                </div>
                            </div>
                            <AnimatePresence>
                                {isOpen && (
                                    <motion.p
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.3 }}
                                        className="text-sm text-slate-300 leading-relaxed mt-4 pt-4 border-t border-white/5 overflow-hidden"
                                    >
                                        {faq.a}
                                    </motion.p>
                                )}
                            </AnimatePresence>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
