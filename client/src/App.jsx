import { Component } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Workspace from './pages/Workspace';
import Templates from './pages/Templates';
import Settings from './pages/Settings';

class GlobalErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('[Code2Cloud] GlobalErrorBoundary caught rendering exception:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-[#07090e] text-slate-100 flex items-center justify-center p-6 font-sans">
                    <div className="max-w-lg w-full bg-[#0d101c] border border-rose-500/30 rounded-3xl p-8 shadow-2xl text-center">
                        <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto mb-4 text-2xl">
                            ⚠️
                        </div>
                        <h2 className="text-xl font-bold text-white mb-2">Code2Cloud Studio Recovery</h2>
                        <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                            A rendering exception occurred in the studio. Your project files in MongoDB and local drafts are preserved.
                        </p>
                        <div className="bg-black/50 border border-white/10 rounded-xl p-3 text-left font-mono text-[11px] text-rose-300 max-h-36 overflow-auto mb-6 whitespace-pre-wrap">
                            {this.state.error?.message || 'Unknown runtime error'}
                        </div>
                        <div className="flex items-center justify-center gap-3">
                            <button
                                onClick={() => { this.setState({ hasError: false }); window.location.reload(); }}
                                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-500/25"
                            >
                                Reload Studio
                            </button>
                            <a
                                href="/dashboard"
                                className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-300 bg-white/[0.04] hover:bg-white/10 border border-white/10 transition-colors"
                            >
                                Return to Dashboard
                            </a>
                        </div>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();
    if (loading) {
        return (
            <div className="min-h-screen bg-[#080810] flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }
    if (!user) return <Navigate to="/" replace />;
    return children;
}

function App() {
    return (
        <GlobalErrorBoundary>
            <AuthProvider>
                <BrowserRouter>
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            style: { background: '#1a1a2e', color: '#e2e8f0', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '10px' },
                            duration: 4000
                        }}
                    />
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/templates" element={<Templates />} />
                        <Route path="/dashboard" element={
                            <ProtectedRoute><Dashboard /></ProtectedRoute>
                        } />
                        <Route path="/workspace/:projectId" element={
                            <ProtectedRoute><Workspace /></ProtectedRoute>
                        } />
                        <Route path="/workshop/:projectId" element={
                            <ProtectedRoute><Workspace /></ProtectedRoute>
                        } />
                        <Route path="/workspace" element={
                            <ProtectedRoute><Dashboard /></ProtectedRoute>
                        } />
                        <Route path="/workshop" element={
                            <ProtectedRoute><Dashboard /></ProtectedRoute>
                        } />
                        <Route path="/settings" element={
                            <ProtectedRoute><Settings /></ProtectedRoute>
                        } />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </BrowserRouter>
            </AuthProvider>
        </GlobalErrorBoundary>
    );
}

export default App;