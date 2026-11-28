import * as THREE from 'three';

/**
 * LaptopScreenTexture
 * Generates an animated, ultra-high-resolution dynamic canvas texture
 * representing the real Code2Cloud AI Website Builder IDE interface.
 */
export class LaptopScreenTexture {
    constructor() {
        this.width = 1024;
        this.height = 640;
        this.canvas = document.createElement('canvas');
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.ctx = this.canvas.getContext('2d');

        this.texture = new THREE.CanvasTexture(this.canvas);
        this.texture.minFilter = THREE.LinearFilter;
        this.texture.magFilter = THREE.LinearFilter;

        this.phase = 0; // 0: Idea/Prompt, 1: Code Generation, 2: Visual Editor, 3: Deploying, 4: Live
        this.phaseProgress = 0;
        this.lastTime = 0;
    }

    setPhase(phase, progress = 0) {
        this.phase = phase;
        this.phaseProgress = progress;
    }

    update(time) {
        const ctx = this.ctx;
        const w = this.width;
        const h = this.height;

        // Auto-advance loop if not driven externally
        const loopTime = (time % 20);
        if (loopTime < 4) {
            this.phase = 0;
            this.phaseProgress = loopTime / 4;
        } else if (loopTime < 8) {
            this.phase = 1;
            this.phaseProgress = (loopTime - 4) / 4;
        } else if (loopTime < 13) {
            this.phase = 2;
            this.phaseProgress = (loopTime - 8) / 5;
        } else if (loopTime < 17) {
            this.phase = 3;
            this.phaseProgress = (loopTime - 13) / 4;
        } else {
            this.phase = 4;
            this.phaseProgress = (loopTime - 17) / 3;
        }

        // -------------------------------------------------------------
        // Background Base (Dark Obsidian IDE)
        // -------------------------------------------------------------
        ctx.fillStyle = '#0a0c18';
        ctx.fillRect(0, 0, w, h);

        // -------------------------------------------------------------
        // Top Window Titlebar
        // -------------------------------------------------------------
        ctx.fillStyle = '#101326';
        ctx.fillRect(0, 0, w, 44);

        // Window Dots
        ctx.fillStyle = '#ff5f56';
        ctx.beginPath(); ctx.arc(24, 22, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffbd2e';
        ctx.beginPath(); ctx.arc(44, 22, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#27c93f';
        ctx.beginPath(); ctx.arc(64, 22, 6, 0, Math.PI * 2); ctx.fill();

        // Project Title & Brand
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.fillText('Code2Cloud IDE', 92, 26);

        ctx.fillStyle = '#818cf8';
        ctx.font = '12px "JetBrains Mono", monospace';
        ctx.fillText('• project / aether-hypercar', 210, 26);

        // Top-right Deploy & Status Button
        const isDeployPhase = this.phase >= 3;
        ctx.fillStyle = isDeployPhase ? '#10b981' : '#6366f1';
        ctx.beginPath();
        ctx.roundRect(w - 140, 9, 120, 26, 6);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(isDeployPhase ? '🚀 DEPLOYED LIVE' : '⚡ 1-CLICK DEPLOY', w - 128, 26);

        // -------------------------------------------------------------
        // Split Layout: Left AI Chat/File Tree (260px)
        // -------------------------------------------------------------
        ctx.fillStyle = '#0c0e1e';
        ctx.fillRect(0, 44, 260, h - 44);
        ctx.strokeStyle = '#1e2238';
        ctx.lineWidth = 1;
        ctx.strokeRect(0, 44, 260, h - 44);

        // Left Panel Header
        ctx.fillStyle = '#a5b4fc';
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.fillText('AI CONVERSATION & FILES', 20, 72);

        // Simulated AI Prompt Chat Bubble
        ctx.fillStyle = '#151833';
        ctx.beginPath();
        ctx.roundRect(16, 88, 228, 86, 8);
        ctx.fill();
        ctx.strokeStyle = '#2d3356';
        ctx.stroke();

        ctx.fillStyle = '#818cf8';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.fillText('USER PROMPT:', 26, 108);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '11px sans-serif';
        ctx.fillText('"Build an ultra-luxury electric', 26, 126);
        ctx.fillText('hypercar showcase with 3D specs,', 26, 142);
        ctx.fillText('range telemetry & preorder VIP."', 26, 158);

        // File Tree List
        ctx.fillStyle = '#64748b';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.fillText('PROJECT FILES', 20, 204);

        const files = [
            { name: '📄 index.html', active: true, tag: 'SYNTHESIZED' },
            { name: '🎨 styles.css', active: false, tag: 'TAILWIND' },
            { name: '⚡ configurator.js', active: false, tag: 'THREE.JS' },
            { name: '📦 package.json', active: false, tag: 'VITE' }
        ];

        files.forEach((f, i) => {
            const y = 224 + i * 32;
            if (f.active) {
                ctx.fillStyle = '#1e2348';
                ctx.beginPath();
                ctx.roundRect(14, y - 14, 232, 26, 6);
                ctx.fill();
            }
            ctx.fillStyle = f.active ? '#ffffff' : '#94a3b8';
            ctx.font = '11px "JetBrains Mono", monospace';
            ctx.fillText(f.name, 26, y + 3);

            ctx.fillStyle = f.active ? '#38bdf8' : '#475569';
            ctx.font = '9px monospace';
            ctx.fillText(f.tag, 185, y + 3);
        });

        // Left Panel Bottom Telemetry Status
        ctx.fillStyle = '#10142b';
        ctx.beginPath();
        ctx.roundRect(16, h - 80, 228, 64, 8);
        ctx.fill();

        ctx.fillStyle = '#22c55e';
        ctx.beginPath(); ctx.arc(30, h - 48, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('Gemini 2.0 Engine Active', 42, h - 44);

        ctx.fillStyle = '#64748b';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText('Cluster: 3 Nodes (Healthy)', 42, h - 28);

        // -------------------------------------------------------------
        // Center Main Preview Canvas (260px -> w - 240px)
        // -------------------------------------------------------------
        const mainW = w - 260 - 240;
        const mainX = 260;

        // Canvas Header (Device viewports)
        ctx.fillStyle = '#0d1022';
        ctx.fillRect(mainX, 44, mainW, 36);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px sans-serif';
        ctx.fillText('Desktop 1440px (100%)', mainX + 24, 66);

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.fillText('LIVE PREVIEW & EDITOR', mainX + mainW - 170, 66);

        // Webpage Mockup Container
        const pageX = mainX + 20;
        const pageY = 96;
        const pageW = mainW - 40;
        const pageH = h - 116;

        ctx.fillStyle = '#070814';
        ctx.beginPath();
        ctx.roundRect(pageX, pageY, pageW, pageH, 10);
        ctx.fill();
        ctx.strokeStyle = '#1e2446';
        ctx.stroke();

        // Inside Webpage Mockup: Header Nav
        ctx.fillStyle = '#ffffff';
        ctx.font = 'black 14px sans-serif';
        ctx.fillText('AETHER // GT', pageX + 20, pageY + 30);

        ctx.fillStyle = '#64748b';
        ctx.font = '10px monospace';
        ctx.fillText('MODELS • TELEMETRY • SPECS • PREORDER', pageX + 160, pageY + 28);

        // Webpage Mockup: Hero Title
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 22px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText('1,800 HP Electric Tri-Motor', pageX + 20, pageY + 80);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px sans-serif';
        ctx.fillText('Zero to sixty in 1.82s. Solid-state cell architecture with carbon active aero.', pageX + 20, pageY + 104);

        // Webpage Mockup: Graphic Car Silhouette / Futuristic Grid
        const carY = pageY + 130;
        const grad = ctx.createLinearGradient(pageX + 20, carY, pageX + pageW - 20, carY + 140);
        grad.addColorStop(0, '#1e1b4b');
        grad.addColorStop(0.5, '#0f172a');
        grad.addColorStop(1, '#0284c7');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(pageX + 20, carY, pageW - 40, 140, 8);
        ctx.fill();

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Car wireframe / speed lines
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
        for (let l = 0; l < 5; l++) {
            ctx.beginPath();
            ctx.moveTo(pageX + 40, carY + 30 + l * 20);
            ctx.lineTo(pageX + pageW - 60, carY + 20 + l * 22);
            ctx.stroke();
        }

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 20px "JetBrains Mono", monospace';
        ctx.fillText('260 MPH • 520 MI RANGE', pageX + 40, carY + 110);

        // -------------------------------------------------------------
        // Visual Editor Target Element: The Inspected Button
        // -------------------------------------------------------------
        const btnX = pageX + 20;
        const btnY = carY + 160;
        const btnW = 160;
        const btnH = 38;

        // Button Color: In phase 2/3/4 it changes to electric violet (#8b5cf6), in phase 0/1 it's orange (#f59e0b)
        const isEdited = this.phase >= 2;
        const btnColor = isEdited ? '#8b5cf6' : '#f59e0b';

        // Glowing selection outline when in Visual Editor mode
        if (this.phase === 2) {
            ctx.strokeStyle = '#c084fc';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
            ctx.strokeRect(btnX - 4, btnY - 4, btnW + 8, btnH + 8);
            ctx.setLineDash([]);

            // Selection Tag
            ctx.fillStyle = '#8b5cf6';
            ctx.beginPath();
            ctx.roundRect(btnX - 4, btnY - 24, 110, 18, 4);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 9px "JetBrains Mono", monospace';
            ctx.fillText('<button.cta>', btnX + 4, btnY - 11);
        }

        // The CTA Button Itself
        ctx.fillStyle = btnColor;
        ctx.beginPath();
        ctx.roundRect(btnX, btnY, btnW, btnH, 8);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('RESERVE VEHICLE →', btnX + 16, btnY + 24);

        // Secondary Button
        ctx.fillStyle = '#1e2338';
        ctx.beginPath();
        ctx.roundRect(btnX + btnW + 14, btnY, 130, btnH, 8);
        ctx.fill();

        ctx.fillStyle = '#cbd5e1';
        ctx.font = 'semibold 11px sans-serif';
        ctx.fillText('CONFIGURATOR', btnX + btnW + 28, btnY + 24);

        // -------------------------------------------------------------
        // Right Panel: Visual Properties Inspector (240px)
        // -------------------------------------------------------------
        const rightX = w - 240;
        ctx.fillStyle = '#0d0f20';
        ctx.fillRect(rightX, 44, 240, h - 44);
        ctx.strokeStyle = '#1e2238';
        ctx.lineWidth = 1;
        ctx.strokeRect(rightX, 44, 240, h - 44);

        // Header
        ctx.fillStyle = '#c084fc';
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.fillText('PROPERTIES INSPECTOR', rightX + 16, 72);

        // Color Swatches Section
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px sans-serif';
        ctx.fillText('Element Fill Color:', rightX + 16, 102);

        const swatches = ['#f59e0b', '#8b5cf6', '#10b981', '#06b6d4', '#ec4899'];
        swatches.forEach((sw, i) => {
            const sx = rightX + 16 + i * 40;
            ctx.fillStyle = sw;
            ctx.beginPath();
            ctx.arc(sx + 14, 126, 12, 0, Math.PI * 2);
            ctx.fill();

            if ((isEdited && sw === '#8b5cf6') || (!isEdited && sw === '#f59e0b')) {
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(sx + 14, 126, 15, 0, Math.PI * 2);
                ctx.stroke();
            }
        });

        // Sliders: Border Radius
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px sans-serif';
        ctx.fillText('Border Radius: 8px', rightX + 16, 172);

        ctx.fillStyle = '#1e2444';
        ctx.fillRect(rightX + 16, 184, 200, 6);
        ctx.fillStyle = '#8b5cf6';
        ctx.fillRect(rightX + 16, 184, isEdited ? 90 : 40, 6);

        // Sliders: Padding
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px sans-serif';
        ctx.fillText('Horizontal Padding: 24px', rightX + 16, 222);

        ctx.fillStyle = '#1e2444';
        ctx.fillRect(rightX + 16, 234, 200, 6);
        ctx.fillStyle = '#8b5cf6';
        ctx.fillRect(rightX + 16, 234, isEdited ? 120 : 60, 6);

        // Deployment Overlay Card on Bottom Right
        if (this.phase >= 3) {
            ctx.fillStyle = '#064e3b';
            ctx.beginPath();
            ctx.roundRect(rightX + 12, h - 140, 216, 120, 8);
            ctx.fill();
            ctx.strokeStyle = '#10b981';
            ctx.stroke();

            ctx.fillStyle = '#34d399';
            ctx.font = 'bold 11px "JetBrains Mono", monospace';
            ctx.fillText('CLOUD DEPLOYMENT', rightX + 24, h - 116);

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 12px sans-serif';
            ctx.fillText('Status: Live 100%', rightX + 24, h - 94);

            ctx.fillStyle = '#a7f3d0';
            ctx.font = '10px monospace';
            ctx.fillText('https://code2cloud.online', rightX + 24, h - 74);
            ctx.fillText('/site/aether-gt', rightX + 24, h - 60);

            ctx.fillStyle = '#10b981';
            ctx.fillText('SSL TLSv1.3 • Port 3000 LB', rightX + 24, h - 38);
        }

        this.texture.needsUpdate = true;
    }
}
