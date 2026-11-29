import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    Save, X, AlertTriangle, Check, RotateCcw,
    FileCode, Layers, Sparkles, CheckCircle2, ArrowRight
} from 'lucide-react';

export default function SaveReviewModal({
    isOpen,
    onClose,
    modifiedFiles = [],
    onConfirmSave,
    onDiscardChanges,
    isSaving = false
}) {
    const [selectedFilePath, setSelectedFilePath] = useState(modifiedFiles[0]?.path || '');
    const [confirmDiscard, setConfirmDiscard] = useState(false);

    if (!isOpen) return null;

    const currentFile = modifiedFiles.find(f => f.path === selectedFilePath) || modifiedFiles[0];

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="w-full max-w-3xl bg-[#0c101d] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
                >
                    {/* Header */}
                    <div className="p-5 border-b border-white/[0.08] flex items-center justify-between bg-white/[0.02]">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-lg shadow-indigo-500/10">
                                <Save className="w-5 h-5" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                                    <span>Review & Confirm Changes</span>
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                                        {modifiedFiles.length} {modifiedFiles.length === 1 ? 'file' : 'files'} pending
                                    </span>
                                </h2>
                                <p className="text-xs text-slate-400">
                                    Verify your visual edits and source modifications before committing to the project database.
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="flex-1 flex overflow-hidden">
                        {/* Modified Files Sidebar */}
                        <div className="w-64 border-r border-white/[0.08] bg-black/20 p-3 space-y-1.5 overflow-y-auto shrink-0">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 block mb-2">
                                Modified Files
                            </label>
                            {modifiedFiles.length === 0 ? (
                                <div className="text-center py-8 text-xs text-slate-500">
                                    No modified files detected
                                </div>
                            ) : (
                                modifiedFiles.map(file => (
                                    <button
                                        key={file.path}
                                        onClick={() => setSelectedFilePath(file.path)}
                                        className={`w-full text-left p-2.5 rounded-xl text-xs font-mono transition-all flex items-center justify-between ${
                                            (selectedFilePath === file.path || (!selectedFilePath && modifiedFiles[0]?.path === file.path))
                                                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                                                : 'text-slate-300 hover:bg-white/[0.05] hover:text-white'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2 truncate">
                                            <FileCode className="w-3.5 h-3.5 shrink-0 opacity-75" />
                                            <span className="truncate">{file.path}</span>
                                        </div>
                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/30 text-amber-300">
                                            diff
                                        </span>
                                    </button>
                                ))
                            )}
                        </div>

                        {/* File Changes Inspector */}
                        <div className="flex-1 p-5 overflow-y-auto space-y-4">
                            {currentFile ? (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between bg-white/[0.03] p-3 rounded-xl border border-white/5">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-mono text-cyan-300 font-semibold">{currentFile.path}</span>
                                            <span className="text-[11px] text-slate-400">• Ready to write</span>
                                        </div>
                                        <div className="text-[11px] font-mono text-slate-400">
                                            {currentFile.newContent?.length || 0} bytes
                                        </div>
                                    </div>

                                    <div className="rounded-xl border border-white/10 bg-[#080a11] overflow-hidden">
                                        <div className="px-3 py-2 bg-white/[0.02] border-b border-white/[0.06] text-[10px] font-mono text-slate-400 flex items-center justify-between">
                                            <span>Current Code Snapshot</span>
                                            <span>Lines: {currentFile.newContent?.split('\n').length || 0}</span>
                                        </div>
                                        <pre className="p-3 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-56 leading-relaxed select-text">
                                            {currentFile.newContent?.slice(0, 2500) || '// Empty file'}
                                            {(currentFile.newContent?.length || 0) > 2500 && '\n\n// ... remaining lines truncated in preview'}
                                        </pre>
                                    </div>

                                    <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/20 text-xs text-indigo-200 flex items-start gap-2.5">
                                        <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                                        <div>
                                            <p className="font-semibold mb-0.5">Continuous State Synchronization</p>
                                            <p className="text-indigo-300/80 text-[11px]">
                                                Confirming save permanently commits all visual element movements, typography updates, and style properties to MongoDB. Your changes will persist across sessions.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-center py-12 text-slate-400">
                                    <CheckCircle2 className="w-12 h-12 text-emerald-400 mb-2 opacity-80" />
                                    <h3 className="text-sm font-semibold text-white">All Changes Synchronized</h3>
                                    <p className="text-xs text-slate-400 max-w-xs mt-1">
                                        No uncommitted files found. Your project is already up-to-date with the database.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="p-4 border-t border-white/[0.08] bg-black/40 flex items-center justify-between shrink-0">
                        {confirmDiscard ? (
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-rose-300 font-medium">Discard all unsaved edits?</span>
                                <button
                                    onClick={() => {
                                        onDiscardChanges();
                                        setConfirmDiscard(false);
                                        onClose();
                                    }}
                                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-sm"
                                >
                                    Yes, Discard
                                </button>
                                <button
                                    onClick={() => setConfirmDiscard(false)}
                                    className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 text-xs transition-all"
                                >
                                    Cancel
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setConfirmDiscard(true)}
                                disabled={modifiedFiles.length === 0 || isSaving}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 text-xs font-semibold transition-all disabled:opacity-40 disabled:pointer-events-none"
                            >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Discard Changes</span>
                            </button>
                        )}

                        <div className="flex items-center gap-2.5">
                            <button
                                onClick={onClose}
                                disabled={isSaving}
                                className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 hover:text-white text-xs font-semibold transition-all"
                            >
                                Continue Editing
                            </button>
                            <button
                                onClick={async () => {
                                    await onConfirmSave();
                                    onClose();
                                }}
                                disabled={modifiedFiles.length === 0 || isSaving}
                                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:pointer-events-none"
                            >
                                {isSaving ? (
                                    <>
                                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        <span>Saving to Cloud...</span>
                                    </>
                                ) : (
                                    <>
                                        <Check className="w-4 h-4" />
                                        <span>Confirm and Save</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
