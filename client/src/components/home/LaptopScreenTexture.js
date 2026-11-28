import * as THREE from 'three';

/**
 * MultiScreenController
 * Synchronizes all 3 workstation displays strictly by external normalized timeline progress (0.0 -> 1.0):
 * - Screen 1 (MacBook Pro): Actual Code2Cloud IDE Workspace (Prompt -> Build -> Visual Editor -> Deploy)
 * - Screen 2 (Left Monitor): AI Generation & Live Syntax-Highlighted Multi-File Code Stream
 * - Screen 3 (Right Monitor): Cloud Deployment Pipeline, Docker Cluster & SSL Telemetry
 *
 * Strictly deterministic from progress so pausing stops all screens at the exact frame.
 */
export class LaptopScreenTexture {
    constructor() {
        // Screen 1: MacBook Pro Retina XDR Canvas
        this.width = 1280;
        this.height = 800;
        this.canvas = document.createElement('canvas');
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.ctx = this.canvas.getContext('2d');
        this.texture = new THREE.CanvasTexture(this.canvas);
        this.texture.colorSpace = THREE.SRGBColorSpace;
        this.texture.minFilter = THREE.LinearFilter;
        this.texture.magFilter = THREE.LinearFilter;

        // Screen 2: Left Monitor (AI Generation & Code Stream)
        this.leftCanvas = document.createElement('canvas');
        this.leftCanvas.width = 960;
        this.leftCanvas.height = 540;
        this.leftCtx = this.leftCanvas.getContext('2d');
        this.leftTexture = new THREE.CanvasTexture(this.leftCanvas);
        this.leftTexture.colorSpace = THREE.SRGBColorSpace;

        // Screen 3: Right Monitor (Cloud Deployment & Telemetry)
        this.rightCanvas = document.createElement('canvas');
        this.rightCanvas.width = 960;
        this.rightCanvas.height = 540;
        this.rightCtx = this.rightCanvas.getContext('2d');
        this.rightTexture = new THREE.CanvasTexture(this.rightCanvas);
        this.rightTexture.colorSpace = THREE.SRGBColorSpace;

        this.lastDrawnProgress = -1;
        this.lastDrawTime = 0;
    }

    /**
     * Draw all three workstation screens for normalized movie progress t in [0, 1].
     */
    updateByProgress(t, force = false) {
        const clamped = Math.max(0, Math.min(1, t));
        // Avoid redundant redraws when frozen / paused at exact same progress
        if (!force && Math.abs(clamped - this.lastDrawnProgress) < 0.0002) return;

        // Cross-device performance throttle: Cap canvas redrawing & texture uploads to ~11 FPS (every 90ms).
        // On Windows laptops and integrated GPUs, this reduces PCIe bus texture upload overhead by >55%!
        // Instant redraw is preserved when force === true (manual seeking, chapter button, or scrubbing).
        const now = performance.now();
        if (!force && (now - this.lastDrawTime < 90) && Math.abs(clamped - this.lastDrawnProgress) < 0.02) {
            return;
        }

        this.lastDrawTime = now;
        this.lastDrawnProgress = clamped;

        this.drawMacBookScreen(clamped);
        this.drawLeftMonitor(clamped);
        this.drawRightMonitor(clamped);
    }

    // Backwards-compatible wrapper if called with time in seconds
    update(time) {
        const loopT = (time % 24) / 24;
        this.updateByProgress(loopT);
    }

    drawMacBookScreen(t) {
        const ctx = this.ctx;
        const w = this.width;
        const h = this.height;

        // Determine narrative phase
        // 0.00 - 0.22: Phase 0 (Idea & Prompt Typing)
        // 0.22 - 0.45: Phase 1 (AI Building Website)
        // 0.45 - 0.72: Phase 2 (Visual Editor: Selecting button, orange -> violet, spacing/typography)
        // 0.72 - 0.88: Phase 3 (Deploying Container)
        // 0.88 - 1.00: Phase 4 (Live Website Revealed)
        let phase = 0;
        if (t >= 0.88) phase = 4;
        else if (t >= 0.72) phase = 3;
        else if (t >= 0.45) phase = 2;
        else if (t >= 0.22) phase = 1;

        // -------------------------------------------------------------
        // Base Background (Exact Code2Cloud Dark Slate #080810)
        // -------------------------------------------------------------
        ctx.fillStyle = '#080810';
        ctx.fillRect(0, 0, w, h);

        // -------------------------------------------------------------
        // Top Code2Cloud Workspace Navbar (54px)
        // -------------------------------------------------------------
        ctx.fillStyle = '#0f0f1a';
        ctx.fillRect(0, 0, w, 54);
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.beginPath(); ctx.moveTo(0, 54); ctx.lineTo(w, 54); ctx.stroke();

        // Traffic dots & Brand
        ctx.fillStyle = '#ff5f56'; ctx.beginPath(); ctx.arc(24, 27, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffbd2e'; ctx.beginPath(); ctx.arc(44, 27, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#27c93f'; ctx.beginPath(); ctx.arc(64, 27, 6, 0, Math.PI * 2); ctx.fill();

        // Code2Cloud Logo Mark
        ctx.fillStyle = '#6366f1';
        ctx.beginPath(); ctx.roundRect(92, 13, 28, 28, 7); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px -apple-system, sans-serif';
        ctx.fillText('C', 100, 33);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px -apple-system, sans-serif';
        ctx.fillText('Code2Cloud', 130, 32);

        ctx.fillStyle = '#64748b';
        ctx.font = '13px monospace';
        ctx.fillText('/ aether-hypercar', 228, 32);

        // Top Center Mode Tabs: Split | Preview | Code
        ctx.fillStyle = '#16162a';
        ctx.beginPath(); ctx.roundRect(450, 11, 250, 32, 8); ctx.fill();
        ctx.fillStyle = '#6366f1';
        ctx.beginPath(); ctx.roundRect(454, 15, 78, 24, 6); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px sans-serif';
        ctx.fillText('Split', 478, 31);
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('Preview', 550, 31);
        ctx.fillText('Code', 638, 31);

        // Top-right Controls: Visual Edit Toggle & Deploy Button
        const isVisualEditActive = phase === 2;
        ctx.fillStyle = isVisualEditActive ? '#7c3aed' : '#1e1e35';
        ctx.beginPath(); ctx.roundRect(w - 300, 11, 130, 32, 8); ctx.fill();
        ctx.fillStyle = isVisualEditActive ? '#ffffff' : '#cbd5e1';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(isVisualEditActive ? '✦ Visual Edit ON' : '✦ Visual Edit', w - 285, 31);

        const isDeploying = phase === 3;
        const isDeployed = phase === 4;
        ctx.fillStyle = isDeployed ? '#10b981' : isDeploying ? '#059669' : '#6366f1';
        ctx.beginPath(); ctx.roundRect(w - 155, 11, 135, 32, 8); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(isDeployed ? '✓ Live Now' : isDeploying ? '⟳ Deploying...' : '🚀 Deploy Site', w - 135, 31);

        // -------------------------------------------------------------
        // Left Sidebar: AI Chat Prompt & File Explorer (310px)
        // -------------------------------------------------------------
        ctx.fillStyle = '#0c0c16';
        ctx.fillRect(0, 54, 310, h - 54);
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.beginPath(); ctx.moveTo(310, 54); ctx.lineTo(310, h); ctx.stroke();

        // File Tree Header
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 11px monospace';
        ctx.fillText('PROJECT EXPLORER', 20, 84);

        const files = ['index.html', 'styles.css', 'app.js', 'components/Hero.html'];
        files.forEach((file, i) => {
            const fy = 104 + i * 32;
            const visible = phase > 0 || (t / 0.22) > i * 0.2;
            if (!visible) return;
            if (i === 0) {
                ctx.fillStyle = 'rgba(99, 102, 241, 0.16)';
                ctx.beginPath(); ctx.roundRect(14, fy - 12, 282, 26, 6); ctx.fill();
            }
            ctx.fillStyle = i === 0 ? '#a5b4fc' : '#94a3b8';
            ctx.font = '13px "JetBrains Mono", monospace';
            ctx.fillText(`• ${file}`, 24, fy + 5);
        });

        // AI Chat Box on Left Sidebar
        ctx.fillStyle = '#141428';
        ctx.beginPath(); ctx.roundRect(16, 260, 278, 175, 12); ctx.fill();
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.3)';
        ctx.stroke();

        ctx.fillStyle = '#818cf8';
        ctx.font = 'bold 11px monospace';
        ctx.fillText('AI ASSISTANT • GEMINI 2.0', 30, 284);

        const fullPrompt = 'Create a futuristic automotive website with an electric hypercar hero, telemetry metrics, and reservation flow.';
        const promptFraction = phase === 0 ? Math.min(1, t / 0.18) : 1;
        const shownChars = Math.floor(fullPrompt.length * promptFraction);
        const promptLines = [];
        const words = fullPrompt.slice(0, shownChars).split(' ');
        let line = '';
        words.forEach((word) => {
            if ((line + word).length > 34) {
                promptLines.push(line);
                line = word + ' ';
            } else {
                line += word + ' ';
            }
        });
        if (line) promptLines.push(line);

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '13px sans-serif';
        promptLines.forEach((l, li) => {
            ctx.fillText(l, 30, 312 + li * 20);
        });

        // AI Status pill below chat
        ctx.fillStyle = '#10b981';
        ctx.beginPath(); ctx.arc(34, 412, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '11px monospace';
        const statusLabel =
            phase === 0 ? 'Synthesizing prompt layout...' :
            phase === 1 ? 'Assembling DOM components (100%)' :
            phase === 2 ? 'Visual Editor: <button.cta> active' :
            phase === 3 ? 'Building Docker container (88%)' :
            'Deployed to https://code2cloud.online';
        ctx.fillText(statusLabel, 46, 416);

        // Prompt Input at Bottom Left
        ctx.fillStyle = '#16162a';
        ctx.beginPath(); ctx.roundRect(16, h - 100, 278, 76, 12); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.font = '12px sans-serif';
        ctx.fillText('Ask AI for targeted refinements...', 30, h - 66);

        // -------------------------------------------------------------
        // Right Visual Inspector Panel (appears during Phase 2: Visual Editor)
        // -------------------------------------------------------------
        const inspectorW = phase === 2 ? 270 : 0;
        const previewX = 330;
        const previewW = w - 350 - inspectorW;

        if (phase === 2) {
            const ix = w - 265;
            ctx.fillStyle = '#101224';
            ctx.fillRect(ix, 54, 265, h - 54);
            ctx.strokeStyle = 'rgba(139, 92, 246, 0.35)';
            ctx.beginPath(); ctx.moveTo(ix, 54); ctx.lineTo(ix, h); ctx.stroke();

            ctx.fillStyle = '#c084fc';
            ctx.font = 'bold 12px monospace';
            ctx.fillText('VISUAL INSPECTOR', ix + 20, 86);

            ctx.fillStyle = '#1a1d36';
            ctx.beginPath(); ctx.roundRect(ix + 18, 100, 228, 34, 8); ctx.fill();
            ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px monospace';
            ctx.fillText('<button.cta-primary>', ix + 28, 121);

            // Color transformation progress inside Phase 2 (0.45 -> 0.72)
            const editT = Math.min(1, Math.max(0, (t - 0.48) / 0.16));
            ctx.fillStyle = '#94a3b8'; ctx.font = '12px sans-serif';
            ctx.fillText('Background Accent', ix + 20, 168);

            const swatches = ['#f97316', '#f59e0b', '#8b5cf6', '#06b6d4', '#10b981'];
            swatches.forEach((col, si) => {
                const sx = ix + 36 + si * 44;
                ctx.fillStyle = col;
                ctx.beginPath(); ctx.arc(sx, 198, 14, 0, Math.PI * 2); ctx.fill();

                const isSelected = (editT < 0.4 && si === 0) || (editT >= 0.4 && si === 2);
                if (isSelected) {
                    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
                    ctx.beginPath(); ctx.arc(sx, 198, 18, 0, Math.PI * 2); ctx.stroke();
                    ctx.lineWidth = 1;
                }
            });

            // Radius & Spacing Sliders
            const radiusVal = Math.round(8 + editT * 10);
            const padVal = Math.round(18 + editT * 16);

            ctx.fillStyle = '#94a3b8'; ctx.font = '12px sans-serif';
            ctx.fillText(`Border Radius: ${radiusVal}px`, ix + 20, 250);
            ctx.fillStyle = '#1e223d'; ctx.fillRect(ix + 20, 266, 220, 6);
            ctx.fillStyle = '#8b5cf6'; ctx.fillRect(ix + 20, 266, 60 + editT * 90, 6);

            ctx.fillStyle = '#94a3b8';
            ctx.fillText(`Horizontal Padding: ${padVal}px`, ix + 20, 310);
            ctx.fillStyle = '#1e223d'; ctx.fillRect(ix + 20, 326, 220, 6);
            ctx.fillStyle = '#8b5cf6'; ctx.fillRect(ix + 20, 326, 80 + editT * 110, 6);

            ctx.fillStyle = '#94a3b8';
            ctx.fillText('Typography: Inter SemiBold', ix + 20, 370);
            ctx.fillStyle = '#181b30';
            ctx.beginPath(); ctx.roundRect(ix + 20, 384, 220, 36, 8); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.font = '12px sans-serif';
            ctx.fillText('Font Size: 15px · Track: -0.02em', ix + 30, 406);
        }

        // -------------------------------------------------------------
        // Center Website Canvas (Generated Automotive Site inside IDE)
        // -------------------------------------------------------------
        const siteY = 76;
        const siteH = h - 98;
        ctx.fillStyle = '#060711';
        ctx.beginPath(); ctx.roundRect(previewX, siteY, previewW, siteH, 12); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.stroke();

        // Site Top Navigation Bar (appears t > 0.14)
        const navOpacity = Math.min(1, Math.max(0.15, (t - 0.1) / 0.12));
        ctx.save();
        ctx.globalAlpha = navOpacity;
        ctx.fillStyle = '#0d0f20';
        ctx.beginPath(); ctx.roundRect(previewX + 16, siteY + 14, previewW - 32, 46, 8); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px sans-serif';
        ctx.fillText('AETHER // GT', previewX + 34, siteY + 42);
        ctx.fillStyle = '#94a3b8'; ctx.font = '12px sans-serif';
        ctx.fillText('Performance   Architecture   Telemetry   Specs', previewX + 170, siteY + 42);
        ctx.restore();

        // Hero Typography inside Generated Website
        const heroOpacity = Math.min(1, Math.max(0.1, (t - 0.18) / 0.14));
        ctx.save();
        ctx.globalAlpha = heroOpacity;
        ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 11px monospace';
        ctx.fillText('ELECTRIC GRAN TURISMO • SERIES 01', previewX + 36, siteY + 104);

        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 34px -apple-system, sans-serif';
        ctx.fillText('1,800 HP Autonomous', previewX + 36, siteY + 148);
        ctx.fillText('Hypercar Engineering.', previewX + 36, siteY + 188);

        ctx.fillStyle = '#94a3b8'; ctx.font = '14px sans-serif';
        ctx.fillText('Dual carbon-ceramic motors, solid-state 120 kWh powertrain & aero.', previewX + 36, siteY + 220);
        ctx.restore();

        // Futuristic Automotive Render Panel inside Site
        const cardOpacity = Math.min(1, Math.max(0.1, (t - 0.25) / 0.15));
        ctx.save();
        ctx.globalAlpha = cardOpacity;
        const cg = ctx.createLinearGradient(previewX + 36, siteY + 245, previewX + previewW - 36, siteY + 430);
        cg.addColorStop(0, '#1e1b4b');
        cg.addColorStop(0.5, '#0f172a');
        cg.addColorStop(1, '#0369a1');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.roundRect(previewX + 36, siteY + 245, previewW - 72, 175, 12); ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.stroke();

        // Car silhouette wireframe inside site
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(previewX + 80, siteY + 370);
        ctx.quadraticCurveTo(previewX + 180, siteY + 280, previewX + 320, siteY + 295);
        ctx.quadraticCurveTo(previewX + 430, siteY + 305, previewX + 510, siteY + 368);
        ctx.lineTo(previewX + 80, siteY + 370);
        ctx.stroke();
        ctx.lineWidth = 1;

        ctx.fillStyle = '#e0f2fe'; ctx.font = 'bold 20px monospace';
        ctx.fillText('1.82s  0-60 MPH  •  520 MI RANGE', previewX + 64, siteY + 398);
        ctx.restore();

        // -------------------------------------------------------------
        // The Interactive Target Button (<button.cta-primary>)
        // Starts Orange (#f97316), turns Electric Violet (#8b5cf6) in Visual Editor!
        // -------------------------------------------------------------
        const editT = phase >= 2 ? (phase === 2 ? Math.min(1, Math.max(0, (t - 0.48) / 0.16)) : 1) : 0;
        const btnBg = editT >= 0.4 ? '#8b5cf6' : '#f97316';
        const btnR = 8 + editT * 10;
        const btnW = 195 + editT * 35;
        const btnH = 44 + editT * 4;
        const btnX = previewX + 36;
        const btnY = siteY + 448;

        if (phase >= 1) {
            if (phase === 2) {
                // Visual Editor Inspector Selection Outline
                ctx.strokeStyle = '#c084fc';
                ctx.lineWidth = 2.5;
                ctx.setLineDash([5, 4]);
                ctx.strokeRect(btnX - 5, btnY - 5, btnW + 10, btnH + 10);
                ctx.setLineDash([]);
                ctx.lineWidth = 1;

                // Violet inspector tag badge matching Workspace.jsx
                ctx.fillStyle = '#7c3aed';
                ctx.beginPath(); ctx.roundRect(btnX - 5, btnY - 26, 130, 20, 5); ctx.fill();
                ctx.fillStyle = '#ffffff'; ctx.font = 'bold 10px monospace';
                ctx.fillText('button.cta-primary', btnX + 3, btnY - 12);
            }

            ctx.fillStyle = btnBg;
            ctx.beginPath(); ctx.roundRect(btnX, btnY, btnW, btnH, btnR); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px sans-serif';
            ctx.fillText('RESERVE CHASSIS →', btnX + 26 + editT * 14, btnY + 27);
        }

        // Bottom Feature Metric Cards inside Site
        if (phase >= 1) {
            const metricTitles = [
                { k: 'DOWNFORCE', v: '980 KG ACTIVE' },
                { k: 'POWERTRAIN', v: 'TRI-MOTOR AWD' },
                { k: 'CHARGING', v: '10 MIN (80%)' }
            ];
            const cardW = (previewW - 96) / 3;
            metricTitles.forEach((m, mi) => {
                const mx = previewX + 36 + mi * (cardW + 12);
                const my = siteY + 520;
                ctx.fillStyle = 'rgba(255,255,255,0.03)';
                ctx.beginPath(); ctx.roundRect(mx, my, cardW, 74, 8); ctx.fill();
                ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.stroke();
                ctx.fillStyle = '#64748b'; ctx.font = 'bold 10px monospace';
                ctx.fillText(m.k, mx + 14, my + 24);
                ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px sans-serif';
                ctx.fillText(m.v, mx + 14, my + 50);
            });
        }

        // -------------------------------------------------------------
        // Deployment Modal Overlay inside MacBook (Phase 3 & 4)
        // -------------------------------------------------------------
        if (phase >= 3) {
            const deployP = phase === 4 ? 1 : Math.min(1, (t - 0.72) / 0.16);
            ctx.fillStyle = 'rgba(8, 10, 20, 0.86)';
            ctx.beginPath(); ctx.roundRect(previewX + 40, siteY + 120, previewW - 80, 310, 16); ctx.fill();
            ctx.strokeStyle = '#10b981'; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;

            ctx.fillStyle = '#34d399'; ctx.font = 'bold 13px monospace';
            ctx.fillText(deployP >= 1 ? '✓ YOUR WEBSITE IS LIVE' : '⟳ CLOUD DEPLOYMENT IN PROGRESS', previewX + 74, siteY + 166);

            ctx.fillStyle = '#ffffff'; ctx.font = 'bold 26px sans-serif';
            ctx.fillText(`${Math.round(deployP * 100)}% Complete`, previewX + 74, siteY + 206);

            // Progress track
            ctx.fillStyle = '#1e293b';
            ctx.beginPath(); ctx.roundRect(previewX + 74, siteY + 226, previewW - 148, 12, 6); ctx.fill();
            ctx.fillStyle = '#10b981';
            ctx.beginPath(); ctx.roundRect(previewX + 74, siteY + 226, (previewW - 148) * deployP, 12, 6); ctx.fill();

            ctx.fillStyle = '#cbd5e1'; ctx.font = '13px monospace';
            ctx.fillText('• Container replicas: 3/3 Active (AWS EC2 Load Balanced)', previewX + 74, siteY + 270);
            ctx.fillText('• SSL Certificate: Let\'s Encrypt TLSv1.3 Verified', previewX + 74, siteY + 296);

            if (deployP >= 0.95) {
                ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
                ctx.beginPath(); ctx.roundRect(previewX + 74, siteY + 324, previewW - 148, 56, 10); ctx.fill();
                ctx.fillStyle = '#6ee7b7'; ctx.font = 'bold 16px monospace';
                ctx.fillText('LIVE URL: https://code2cloud.online/site/aether-gt', previewX + 94, siteY + 358);
            }
        }

        this.texture.needsUpdate = true;
    }

    drawLeftMonitor(t) {
        const ctx = this.leftCtx;
        const w = this.leftCanvas.width;
        const h = this.leftCanvas.height;

        ctx.fillStyle = '#070812';
        ctx.fillRect(0, 0, w, h);

        // Top Bar
        ctx.fillStyle = '#0f1326';
        ctx.fillRect(0, 0, w, 46);
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.25)';
        ctx.beginPath(); ctx.moveTo(0, 46); ctx.lineTo(w, 46); ctx.stroke();

        ctx.fillStyle = '#60a5fa';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('LIVE CODE EDITOR & AGENT PIPELINE // main', 24, 29);

        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 12px monospace';
        ctx.fillText('● GIT SYNCED', w - 125, 29);

        // Top 56%: Live Syntax-Highlighted Code Editor
        const codeLines = [
            '// Synthesized Component: AetherHypercarHero.jsx',
            'export default function AetherHero({ onReserve }) {',
            '  const [activeAccent, setAccent] = useState("violet");',
            '  return (',
            '    <section className="bg-obsidian-950 text-white px-8">',
            '      <Badge>AUTONOMOUS AI TELEMETRY • 520 MI</Badge>',
            '      <h1 className="text-6xl font-black">1,800 HP</h1>',
            '      <button',
            t >= 0.56 ? '        className="bg-violet-600 px-9 py-3.5 rounded-2xl"' : '        className="bg-orange-500 px-6 py-3 rounded-lg"',
            '        onClick={onReserve}>RESERVE CHASSIS →</button>',
            '    </section>',
            '  );',
            '}'
        ];

        const shownLines = Math.max(4, Math.floor(codeLines.length * Math.min(1, t * 2.5)));
        codeLines.slice(0, shownLines).forEach((line, idx) => {
            const y = 76 + idx * 21;
            const isEditedLine = t >= 0.45 && t < 0.72 && idx === 8;
            if (isEditedLine) {
                ctx.fillStyle = 'rgba(59, 130, 246, 0.24)';
                ctx.fillRect(14, y - 15, w - 28, 20);
            }
            ctx.fillStyle = '#475569';
            ctx.font = '12px monospace';
            ctx.fillText(String(idx + 1).padStart(2, '0'), 24, y);

            ctx.fillStyle = line.includes('bg-violet') ? '#c084fc' : line.includes('bg-orange') ? '#fb923c' : idx === 0 ? '#34d399' : '#cbd5e1';
            ctx.font = '13px "JetBrains Mono", monospace';
            ctx.fillText(line, 58, y);
        });

        // Bottom 40%: Integrated Build & AI Agent Terminal
        const termY = 342;
        ctx.fillStyle = '#05060c';
        ctx.fillRect(16, termY, w - 32, h - termY - 16);
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.35)';
        ctx.strokeRect(16, termY, w - 32, h - termY - 16);

        ctx.fillStyle = '#0c1020';
        ctx.fillRect(16, termY, w - 32, 30);
        ctx.fillStyle = '#93c5fd';
        ctx.font = 'bold 12px monospace';
        ctx.fillText('TERMINAL  •  CODE2CLOUD AGENT LOGS', 30, termY + 20);

        const termLogs = [
            { txt: '$ code2cloud generate --model gemini-2.0-flash --target aether-gt', col: '#e2e8f0' },
            { txt: '✓ Parsed AST layout tree (14 sections, responsive breakpoints)', col: '#34d399' },
            { txt: t >= 0.48 ? '✓ Visual Inspector: Updated cta-primary (#f97316 -> #8b5cf6)' : '⟳ Waiting for visual property adjustments...', col: t >= 0.48 ? '#a78bfa' : '#94a3b8' },
            { txt: t >= 0.72 ? '$ vite build && docker compose up --scale backend=3 ✓ (512ms)' : '• Ready for 1-click container deployment', col: t >= 0.72 ? '#38bdf8' : '#64748b' },
            { txt: t >= 0.88 ? '🚀 LIVE ENDPOINT: https://code2cloud.online/site/aether-gt' : '• SSL TLSv1.3 certificate & Prometheus scrape armed', col: t >= 0.88 ? '#34d399' : '#64748b' }
        ];

        termLogs.forEach((log, li) => {
            ctx.fillStyle = log.col;
            ctx.font = '12px "JetBrains Mono", monospace';
            ctx.fillText(log.txt, 30, termY + 56 + li * 25);
        });

        this.leftTexture.needsUpdate = true;
    }

    drawRightMonitor(t) {
        const ctx = this.rightCtx;
        const w = this.rightCanvas.width;
        const h = this.rightCanvas.height;

        ctx.fillStyle = '#060812';
        ctx.fillRect(0, 0, w, h);

        // Sophisticated Top Engineering Header
        ctx.fillStyle = '#0e1226';
        ctx.fillRect(0, 0, w, 48);
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)';
        ctx.beginPath(); ctx.moveTo(0, 48); ctx.lineTo(w, 48); ctx.stroke();

        ctx.fillStyle = '#22c55e';
        ctx.beginPath(); ctx.arc(28, 24, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px -apple-system, sans-serif';
        ctx.fillText('AI ANALYTICS & PRODUCTION CLUSTER DASHBOARD', 44, 29);

        ctx.fillStyle = '#60a5fa';
        ctx.font = 'bold 12px monospace';
        ctx.fillText('STREAMING LIVE', w - 135, 29);

        // Top Row: 4 Meaningful Engineering Telemetry KPI Tiles
        const tokensPerSec = Math.round(1180 + Math.sin(t * 14) * 240 + (t < 0.45 ? 320 : 0));
        const reqPerSec = (72.4 + Math.cos(t * 10) * 14.2 + (t >= 0.72 ? 28 : 0)).toFixed(1);
        const cpuUsage = Math.round(21 + Math.sin(t * 9) * 7 + (t >= 0.72 ? 12 : 0));
        const dbLatency = (8.4 + Math.abs(Math.sin(t * 12)) * 3.1).toFixed(1);

        const kpis = [
            { label: 'AI MODEL TOKENS/S', val: `${tokensPerSec}`, sub: 'Gemini 2.0 Flash', col: '#60a5fa' },
            { label: 'API REQUEST RATE', val: `${reqPerSec}/s`, sub: '3x Nginx Load Balanced', col: '#38bdf8' },
            { label: 'CLUSTER CPU & MEM', val: `${cpuUsage}%`, sub: '392 MB / 2.0 GB Heap', col: '#818cf8' },
            { label: 'DB P95 LATENCY', val: `${dbLatency} ms`, sub: 'PostgreSQL Pool OK', col: '#34d399' }
        ];

        kpis.forEach((k, idx) => {
            const bx = 22 + idx * 232;
            ctx.fillStyle = '#0c1022';
            ctx.beginPath(); ctx.roundRect(bx, 66, 218, 92, 10); ctx.fill();
            ctx.strokeStyle = 'rgba(59, 130, 246, 0.22)';
            ctx.stroke();

            ctx.fillStyle = '#94a3b8';
            ctx.font = 'bold 10px monospace';
            ctx.fillText(k.label, bx + 16, 88);

            ctx.fillStyle = k.col;
            ctx.font = 'bold 24px -apple-system, sans-serif';
            ctx.fillText(k.val, bx + 16, 122);

            ctx.fillStyle = '#64748b';
            ctx.font = '11px sans-serif';
            ctx.fillText(k.sub, bx + 16, 144);
        });

        // Main Left Panel (width 590px): Animated Area + Line Telemetry Chart
        const chartX = 22;
        const chartY = 176;
        const chartW = 590;
        const chartH = 290;

        ctx.fillStyle = '#090c1a';
        ctx.beginPath(); ctx.roundRect(chartX, chartY, chartW, chartH, 12); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.stroke();

        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 12px monospace';
        ctx.fillText('WEBSITE TRAFFIC & AI GENERATION THROUGHPUT', chartX + 18, chartY + 28);

        // Coordinate grid inside chart
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.14)';
        for (let gx = chartX + 20; gx <= chartX + chartW - 20; gx += 75) {
            ctx.beginPath(); ctx.moveTo(gx, chartY + 46); ctx.lineTo(gx, chartY + chartH - 28); ctx.stroke();
        }
        for (let gy = chartY + 48; gy <= chartY + chartH - 28; gy += 54) {
            ctx.beginPath(); ctx.moveTo(chartX + 20, gy); ctx.lineTo(chartX + chartW - 20, gy); ctx.stroke();
        }

        // Animated Royal-Blue Area Fill Curve (AI Inference)
        const gradArea = ctx.createLinearGradient(0, chartY + 50, 0, chartY + chartH - 28);
        gradArea.addColorStop(0, 'rgba(37, 99, 235, 0.45)');
        gradArea.addColorStop(1, 'rgba(37, 99, 235, 0.02)');

        ctx.beginPath();
        const baseLineY = chartY + chartH - 28;
        ctx.moveTo(chartX + 20, baseLineY);
        const pts = [];
        for (let i = 0; i <= 24; i++) {
            const px = chartX + 20 + i * ((chartW - 40) / 24);
            const val = 0.45 + 0.32 * Math.sin(i * 0.45 + t * 10) + 0.15 * Math.cos(i * 0.9 - t * 6);
            const py = baseLineY - val * (chartH - 96);
            pts.push([px, py]);
            ctx.lineTo(px, py);
        }
        ctx.lineTo(chartX + chartW - 20, baseLineY);
        ctx.closePath();
        ctx.fillStyle = gradArea;
        ctx.fill();

        // Crisp Stroke on Top
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.stroke();

        // Secondary Cyan Line (Live Site Traffic)
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
            const px = chartX + 20 + i * ((chartW - 40) / 24);
            const val = 0.25 + 0.22 * Math.cos(i * 0.55 + t * 8) + (t >= 0.72 ? 0.22 : 0);
            const py = baseLineY - val * (chartH - 96);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.lineWidth = 1;

        // Right Panel (width 310px): Cluster Infrastructure & Deployment Nodes
        const nodeX = chartX + chartW + 16;
        const nodeW = w - nodeX - 22;
        ctx.fillStyle = '#090c1a';
        ctx.beginPath(); ctx.roundRect(nodeX, chartY, nodeW, chartH, 12); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.stroke();

        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 12px monospace';
        ctx.fillText('INFRASTRUCTURE HEALTH', nodeX + 16, chartY + 28);

        const services = [
            { name: 'backend-replica-1', stat: 'UP 14ms', bar: 0.34, col: '#22c55e' },
            { name: 'backend-replica-2', stat: 'UP 11ms', bar: 0.28, col: '#22c55e' },
            { name: 'backend-replica-3', stat: 'UP 13ms', bar: 0.31, col: '#22c55e' },
            { name: 'prometheus-scrape', stat: 'ACTIVE', bar: 0.78, col: '#3b82f6' }
        ];

        services.forEach((svc, si) => {
            const sy = chartY + 54 + si * 58;
            ctx.fillStyle = '#cbd5e1';
            ctx.font = 'bold 12px monospace';
            ctx.fillText(svc.name, nodeX + 16, sy + 12);
            ctx.fillStyle = svc.col;
            ctx.font = 'bold 11px monospace';
            ctx.fillText(svc.stat, nodeX + nodeW - 76, sy + 12);

            ctx.fillStyle = '#1e293b';
            ctx.beginPath(); ctx.roundRect(nodeX + 16, sy + 24, nodeW - 32, 8, 4); ctx.fill();
            ctx.fillStyle = svc.col;
            ctx.beginPath(); ctx.roundRect(nodeX + 16, sy + 24, (nodeW - 32) * (svc.bar + Math.sin(t * 8 + si) * 0.05), 8, 4); ctx.fill();
        });

        // Bottom Status Footer Strip
        ctx.fillStyle = t >= 0.72 ? '#34d399' : '#60a5fa';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(
            t >= 0.88
                ? '✓ DEPLOYMENT LIVE: https://code2cloud.online/site/aether-gt  •  TLSv1.3 VERIFIED'
                : '• TELEMETRY ONLINE: PROMETHEUS + GRAFANA ACTIVE ON 3-CONTAINER CLUSTER',
            22,
            510
        );

        this.rightTexture.needsUpdate = true;
    }
}
