import { useState } from 'react';
import {
    Type, Heading1, Heading2, AlignLeft, MousePointerClick,
    Image as ImageIcon, Grid, LayoutTemplate, Layers, Plus,
    Sparkles, CreditCard, Star, MessageSquare, ArrowRight,
    Divide, CheckCircle2, Search
} from 'lucide-react';

const INSERT_ITEMS = [
    {
        category: 'Typography',
        items: [
            {
                id: 'h1',
                label: 'Heading 1',
                desc: 'Main hero section title',
                icon: Heading1,
                snippet: `<h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-tight mb-4">Craft Exceptional Experiences</h1>`
            },
            {
                id: 'h2',
                label: 'Heading 2',
                desc: 'Section header title',
                icon: Heading2,
                snippet: `<h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-3">Designed for the Next Generation</h2>`
            },
            {
                id: 'p',
                label: 'Paragraph',
                desc: 'Readable descriptive body copy',
                icon: AlignLeft,
                snippet: `<p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mb-6">Empower your digital presence with autonomous AI engineering. Build, design, and deploy in record time without touching boilerplate.</p>`
            },
            {
                id: 'badge',
                label: 'Pill Badge',
                desc: 'Product announcement or status tag',
                icon: Sparkles,
                snippet: `<div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-4"><span>✨ Powered by Code2Cloud AI OS</span></div>`
            }
        ]
    },
    {
        category: 'Buttons & Links',
        items: [
            {
                id: 'btn-primary',
                label: 'Primary Button',
                desc: 'High-visibility solid call-to-action',
                icon: MousePointerClick,
                snippet: `<button className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-lg shadow-indigo-500/25 transition-all hover:scale-[1.02] active:scale-[0.98]">Get Started Free</button>`
            },
            {
                id: 'btn-gradient',
                label: 'Gradient Button',
                desc: 'Electric modern gradient button',
                icon: Sparkles,
                snippet: `<button className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:opacity-95 text-white text-sm font-bold shadow-xl shadow-cyan-500/20 transition-all hover:scale-[1.02]">Explore Platform →</button>`
            },
            {
                id: 'btn-outline',
                label: 'Outline Button',
                desc: 'Secondary subtle bordered button',
                icon: MousePointerClick,
                snippet: `<button className="px-5 py-2.5 rounded-xl border border-white/20 hover:border-white/40 bg-white/[0.03] hover:bg-white/[0.08] text-white text-sm font-semibold transition-all">Documentation</button>`
            }
        ]
    },
    {
        category: 'Containers & Layout',
        items: [
            {
                id: 'card',
                label: 'Feature Card',
                desc: 'Glassmorphic card with icon and description',
                icon: CreditCard,
                snippet: `<div className="p-6 rounded-2xl bg-[#0f1424] border border-white/10 hover:border-indigo-500/40 transition-all shadow-xl group"><div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-4 group-hover:scale-110 transition-transform">⚡</div><h3 className="text-lg font-bold text-white mb-2">Autonomous Speed</h3><p className="text-xs text-slate-400 leading-relaxed">Instant generation with zero runtime overhead and direct visual manipulation.</p></div>`
            },
            {
                id: 'grid-2',
                label: '2-Column Grid',
                desc: 'Side-by-side balanced responsive layout',
                icon: Grid,
                snippet: `<div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-8 w-full"><div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10"><h3 className="text-base font-bold text-white mb-2">Column 1</h3><p className="text-xs text-slate-400">Content here...</p></div><div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10"><h3 className="text-base font-bold text-white mb-2">Column 2</h3><p className="text-xs text-slate-400">Content here...</p></div></div>`
            },
            {
                id: 'grid-3',
                label: '3-Column Grid',
                desc: 'Triple-column feature showcase',
                icon: LayoutTemplate,
                snippet: `<div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-8 w-full"><div className="p-5 rounded-xl bg-white/[0.02] border border-white/10"><h4 className="text-sm font-bold text-white mb-1">Feature A</h4><p className="text-xs text-slate-400">Description</p></div><div className="p-5 rounded-xl bg-white/[0.02] border border-white/10"><h4 className="text-sm font-bold text-white mb-1">Feature B</h4><p className="text-xs text-slate-400">Description</p></div><div className="p-5 rounded-xl bg-white/[0.02] border border-white/10"><h4 className="text-sm font-bold text-white mb-1">Feature C</h4><p className="text-xs text-slate-400">Description</p></div></div>`
            },
            {
                id: 'divider',
                label: 'Divider Line',
                desc: 'Gradient accent separation line',
                icon: Divide,
                snippet: `<div className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent my-8" />`
            }
        ]
    },
    {
        category: 'Media & Visuals',
        items: [
            {
                id: 'img',
                label: 'Showcase Image',
                desc: 'Rounded image with border and shadow',
                icon: ImageIcon,
                snippet: `<img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80" alt="Platform Dashboard" className="w-full h-72 object-cover rounded-2xl border border-white/10 shadow-2xl my-6" />`
            },
            {
                id: 'testimonial',
                label: 'Testimonial Card',
                desc: 'Social proof card with avatar and quote',
                icon: Star,
                snippet: `<div className="p-6 rounded-2xl bg-gradient-to-b from-white/[0.05] to-transparent border border-white/10"><div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">AK</div><div><p className="text-xs font-bold text-white">Alex Rivera</p><p className="text-[10px] text-slate-400">Founder @ TechFlow</p></div></div><p className="text-xs text-slate-300 italic">"Code2Cloud completely transformed how we ship client sites. Zero token waste on visual tweaks."</p></div>`
            }
        ]
    }
];

export default function InsertPanel({ onInsertSnippet }) {
    const [searchQuery, setSearchQuery] = useState('');

    const filteredCategories = INSERT_ITEMS.map(cat => ({
        ...cat,
        items: cat.items.filter(item =>
            item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.desc.toLowerCase().includes(searchQuery.toLowerCase())
        )
    })).filter(cat => cat.items.length > 0);

    return (
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#090b12]">
            {/* Header */}
            <div className="p-3 border-b border-white/[0.06] bg-white/[0.02] shrink-0">
                <div className="flex items-center gap-2 mb-2.5">
                    <Plus className="w-4 h-4 text-emerald-400" />
                    <div>
                        <h3 className="text-xs font-bold text-white tracking-wide">Insert Components</h3>
                        <p className="text-[10px] text-slate-400">Add pre-engineered responsive blocks</p>
                    </div>
                </div>

                <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Search elements & blocks..."
                        className="w-full pl-8 pr-3 py-1.5 bg-black/40 border border-white/10 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                </div>
            </div>

            {/* Elements Catalog */}
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
                {filteredCategories.length === 0 ? (
                    <div className="text-center py-10 text-xs text-slate-500">
                        No elements matching "{searchQuery}"
                    </div>
                ) : (
                    filteredCategories.map(cat => (
                        <div key={cat.category} className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                                {cat.category}
                            </label>
                            <div className="space-y-1.5">
                                {cat.items.map(item => {
                                    const Icon = item.icon;
                                    return (
                                        <button
                                            key={item.id}
                                            onClick={() => onInsertSnippet(item)}
                                            className="w-full text-left p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.05] hover:border-emerald-500/40 transition-all flex items-center justify-between group"
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <div className="w-7 h-7 rounded-lg bg-black/40 border border-white/10 flex items-center justify-center text-slate-400 group-hover:text-emerald-400 group-hover:border-emerald-500/30 transition-colors shrink-0">
                                                    <Icon className="w-3.5 h-3.5" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-xs font-semibold text-slate-200 group-hover:text-white transition-colors">
                                                        {item.label}
                                                    </p>
                                                    <p className="text-[10px] text-slate-400 truncate">
                                                        {item.desc}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="opacity-0 group-hover:opacity-100 transition-opacity px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold shrink-0">
                                                + Add
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Footer tip */}
            <div className="p-2.5 border-t border-white/[0.06] bg-black/20 text-[10px] text-slate-400 flex items-center justify-between font-mono shrink-0">
                <span>⚡ Zero-token instant insertion</span>
            </div>
        </div>
    );
}
