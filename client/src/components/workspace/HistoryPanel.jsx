import {
    History, Undo2, Redo2, Clock, Check, RotateCcw,
    Layers, Palette, Type, Move, Plus, Trash2, ArrowRight
} from 'lucide-react';

const getCategoryIcon = (category) => {
    switch (category) {
        case 'style':
            return <Palette className="w-3.5 h-3.5 text-pink-400" />;
        case 'layout':
            return <Move className="w-3.5 h-3.5 text-indigo-400" />;
        case 'text':
            return <Type className="w-3.5 h-3.5 text-cyan-400" />;
        case 'insert':
            return <Plus className="w-3.5 h-3.5 text-emerald-400" />;
        case 'delete':
            return <Trash2 className="w-3.5 h-3.5 text-rose-400" />;
        default:
            return <Layers className="w-3.5 h-3.5 text-amber-400" />;
    }
};

const formatTime = (date) => {
    if (!date) return '';
    const diff = Date.now() - new Date(date).getTime();
    const secs = Math.floor(diff / 1000);
    if (secs < 30) return 'Just now';
    if (secs < 60) return `${secs}s ago`;
    const mins = Math.floor(secs / 60);
    if (mins < 60) return `${mins}m ago`;
    return `${Math.floor(mins / 60)}h ago`;
};

export default function HistoryPanel({
    undoStack = [],
    redoStack = [],
    onUndo,
    onRedo,
    onRestoreEntry,
    onClearHistory
}) {
    const totalTransactions = undoStack.length + redoStack.length;

    return (
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#090b12]">
            {/* Header / Summary */}
            <div className="p-3 border-b border-white/[0.06] bg-white/[0.02] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-indigo-400" />
                    <div>
                        <h3 className="text-xs font-bold text-white tracking-wide">Transactional History</h3>
                        <p className="text-[10px] text-slate-400">{undoStack.length} past states • {redoStack.length} forward</p>
                    </div>
                </div>

                <div className="flex items-center gap-1">
                    <button
                        onClick={onUndo}
                        disabled={undoStack.length === 0}
                        title="Undo Last Action (⌘Z)"
                        className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-slate-300 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all"
                    >
                        <Undo2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                        onClick={onRedo}
                        disabled={redoStack.length === 0}
                        title="Redo Action (⌘⇧Z)"
                        className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-slate-300 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all"
                    >
                        <Redo2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            {/* Timeline List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {undoStack.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center py-12 px-4">
                        <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-center text-slate-500 mb-2">
                            <Clock className="w-5 h-5" />
                        </div>
                        <h4 className="text-xs font-semibold text-slate-300">Clean History</h4>
                        <p className="text-[11px] text-slate-500 max-w-[200px] mt-1 leading-normal">
                            Edits, element movements, text tweaks, and style changes will be recorded here chronologically.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between px-1 mb-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Recent Transactions</span>
                            <span className="text-[10px] text-indigo-400 font-mono">Click to jump back</span>
                        </div>

                        {/* Current State indicator */}
                        <div className="p-2.5 rounded-xl bg-indigo-950/40 border border-indigo-500/30 flex items-center justify-between shadow-sm">
                            <div className="flex items-center gap-2.5">
                                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                <span className="text-xs font-semibold text-indigo-100">Live Workspace State</span>
                            </div>
                            <span className="text-[10px] font-mono text-emerald-400 font-medium px-1.5 py-0.5 rounded bg-emerald-500/10">Active</span>
                        </div>

                        {/* List of past undoable operations (top = most recent) */}
                        {[...undoStack].reverse().map((entry, idx) => (
                            <button
                                key={entry.id || idx}
                                onClick={() => onRestoreEntry(entry)}
                                className="w-full text-left p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.07] border border-white/[0.04] hover:border-indigo-500/30 transition-all flex items-center justify-between group"
                            >
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-6 h-6 rounded-lg bg-black/40 border border-white/5 flex items-center justify-center shrink-0">
                                        {getCategoryIcon(entry.category)}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs font-medium text-slate-200 truncate group-hover:text-white transition-colors">
                                            {entry.title || 'Visual Modification'}
                                        </p>
                                        <p className="text-[10px] text-slate-500 flex items-center gap-1 font-mono">
                                            <span>{formatTime(entry.timestamp)}</span>
                                            {entry.category && <span>• {entry.category}</span>}
                                        </p>
                                    </div>
                                </div>

                                <div className="opacity-0 group-hover:opacity-100 transition-opacity text-indigo-400 shrink-0 ml-2">
                                    <RotateCcw className="w-3.5 h-3.5" />
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Footer */}
            {undoStack.length > 0 && (
                <div className="p-2.5 border-t border-white/[0.06] bg-black/20 flex items-center justify-between text-[11px] text-slate-400 shrink-0">
                    <span className="font-mono text-[10px] text-slate-500">Shortcuts: ⌘Z / ⌘⇧Z</span>
                    {onClearHistory && (
                        <button
                            onClick={onClearHistory}
                            className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors"
                        >
                            Clear stack
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
