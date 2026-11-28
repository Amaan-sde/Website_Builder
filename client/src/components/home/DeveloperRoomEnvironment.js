import * as THREE from 'three';

/**
 * DeveloperRoomEnvironment
 * Builds a full-enclosed premium personal developer/gaming room around the existing workstation:
 *  - Architectural walls, ceiling, floor, window, curtains
 *  - Avengers / Marvel superhero poster wall art
 *  - Bookshelf with programming books
 *  - RGB LED strips, desk lamp, cozy ambient accent lights
 *  - Indoor plants, small decor items
 *  - City night-view window
 *
 * Everything is placed to remain visible and aesthetic during full 360-degree orbit.
 * The existing workstation, character, monitors, and all controls are NOT touched.
 */

// ─── ROOM CONSTANTS ───────────────────────────────────────────────────────────
const ROOM_W  = 11.0;   // width  (X)
const ROOM_D  = 10.0;   // depth  (Z)  — +Z is "in front" of character
const ROOM_H  = 3.4;    // height (Y)
const FLOOR_Y = -0.92;
const CEIL_Y  = FLOOR_Y + ROOM_H;

// Shared materials
function matteBlack(color = 0x0d0e14, rough = 0.72, metal = 0.08) {
    return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
}

function woodMat(color = 0x3b2a1a, rough = 0.78, metal = 0.0) {
    return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function box(w, h, d, mat, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
}

function poster(group, label, hexColor, hexAccent, x, y, z, ry, pw = 0.56, ph = 0.76) {
    const pg = new THREE.Group();
    pg.position.set(x, y, z);
    pg.rotation.y = ry;

    // Frame
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1a1a2e, metalness: 0.75, roughness: 0.3 });
    const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.044, ph + 0.044, 0.018), frameMat);
    outerFrame.castShadow = true;
    pg.add(outerFrame);

    // Poster canvas
    const canvas = document.createElement('canvas');
    canvas.width  = 384;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, 512);
    const c1 = new THREE.Color(hexColor);
    const c2 = new THREE.Color(hexAccent);
    bg.addColorStop(0, `rgb(${Math.round(c1.r*255)},${Math.round(c1.g*255)},${Math.round(c1.b*255)})`);
    bg.addColorStop(1, `rgb(${Math.round(c2.r*255)},${Math.round(c2.g*255)},${Math.round(c2.b*255)})`);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 384, 512);

    // Silhouette geometric shapes per hero
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(192, 230, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Hero symbol / icon
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(192, 220, 68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Cross/star pattern for variety
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 9;
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(192, 220);
        ctx.lineTo(192 + Math.cos(a) * 68, 220 + Math.sin(a) * 68);
        ctx.stroke();
    }
    ctx.restore();

    // MARVEL label
    ctx.fillStyle = '#ff0000';
    ctx.font = 'bold 28px Arial Black, Arial';
    ctx.textAlign = 'center';
    ctx.fillText('MARVEL', 192, 42);

    // Hero name
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px Arial Black, Arial';
    ctx.fillText(label.toUpperCase(), 192, 460);

    ctx.font = 'bold 15px Arial';
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillText('STUDIOS', 192, 490);

    // Decorative horizontal line
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, 410); ctx.lineTo(324, 410);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const display = new THREE.Mesh(
        new THREE.PlaneGeometry(pw, ph),
        new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
    );
    display.position.z = 0.011;
    pg.add(display);

    // subtle poster-lighting point
    const pl = new THREE.PointLight(hexColor, 0.22, 1.4);
    pl.position.set(0, ph * 0.3, 0.3);
    pg.add(pl);

    group.add(pg);
    return pg;
}

function bigPoster(group, title, label1, label2, label3, label4, x, y, z, ry) {
    const pg = new THREE.Group();
    pg.position.set(x, y, z);
    pg.rotation.y = ry;

    const pw = 1.12, ph = 0.72;
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1a1a2e, metalness: 0.75, roughness: 0.3 });
    pg.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(pw + 0.05, ph + 0.05, 0.022), frameMat), { castShadow: true }));

    const canvas = document.createElement('canvas');
    canvas.width  = 768;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');

    // Deep space gradient background
    const bg = ctx.createLinearGradient(0, 0, 768, 480);
    bg.addColorStop(0,   '#0a0015');
    bg.addColorStop(0.4, '#0d0028');
    bg.addColorStop(1,   '#1a0033');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 768, 480);

    // Star field
    ctx.save();
    for (let i = 0; i < 90; i++) {
        ctx.globalAlpha = Math.random() * 0.65 + 0.1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(Math.random() * 768, Math.random() * 480, Math.random() * 1.4 + 0.3, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();

    // Golden circle motif
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = '#f5a623';
    ctx.lineWidth = 24;
    ctx.beginPath(); ctx.arc(384, 240, 160, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 0.10;
    ctx.beginPath(); ctx.arc(384, 240, 220, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // Avengers "A" symbol
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = '#f5a623';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(384, 110); ctx.lineTo(290, 310); ctx.lineTo(478, 310); ctx.closePath();
    ctx.stroke();
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.moveTo(316, 254); ctx.lineTo(452, 254);
    ctx.stroke();
    ctx.restore();

    // MARVEL banner
    ctx.fillStyle = '#e30613';
    ctx.font = 'bold 32px Arial Black, Arial';
    ctx.textAlign = 'center';
    ctx.fillText('MARVEL STUDIOS', 384, 46);

    // Avengers title
    ctx.fillStyle = '#f5a623';
    ctx.font = 'bold 56px Arial Black, Arial';
    ctx.fillText(title, 384, 390);

    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = 'bold 20px Arial';
    ctx.fillText(`${label1}  •  ${label2}  •  ${label3}  •  ${label4}`, 384, 430);

    // Decorative rule
    ctx.strokeStyle = '#f5a623';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.5;
    ctx.beginPath(); ctx.moveTo(80, 342); ctx.lineTo(688, 342); ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const display = new THREE.Mesh(
        new THREE.PlaneGeometry(pw, ph),
        new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
    );
    display.position.z = 0.014;
    pg.add(display);

    const pl = new THREE.PointLight(0xf5a623, 0.35, 2.2);
    pl.position.set(0, 0, 0.5);
    pg.add(pl);

    group.add(pg);
    return pg;
}

// ─── BOOKSHELF ────────────────────────────────────────────────────────────────
function buildBookshelf(group, x, y, z, ry) {
    const sg = new THREE.Group();
    sg.position.set(x, y, z);
    sg.rotation.y = ry;

    const woodM   = woodMat(0x3b2a1a);
    const shelfW  = 1.0;
    const shelfD  = 0.26;
    const shelfH  = 0.018;
    const nShelves = 4;
    const shelfSpacing = 0.46;

    // Side panels
    [-shelfW / 2, shelfW / 2].forEach(sx => {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.022, nShelves * shelfSpacing + 0.08, shelfD), woodM);
        panel.position.set(sx, (nShelves * shelfSpacing) / 2, 0);
        panel.castShadow = true; panel.receiveShadow = true;
        sg.add(panel);
    });

    // Back panel
    const back = new THREE.Mesh(new THREE.BoxGeometry(shelfW, nShelves * shelfSpacing + 0.08, 0.012), matteBlack(0x121218, 0.9));
    back.position.set(0, (nShelves * shelfSpacing) / 2, -shelfD / 2 + 0.006);
    back.receiveShadow = true;
    sg.add(back);

    // Shelves + books
    const bookColors = [0x1e3a5f, 0x4a1942, 0x1a3d2b, 0xb8431a, 0x2d2d6b, 0x5c1a1a, 0x1e4a3f, 0x8b6914];
    const bookTitles = ['JS', 'PY', 'AI', 'ML', 'TS', 'GO', 'DB', 'OS'];

    for (let s = 0; s < nShelves; s++) {
        const sy = s * shelfSpacing + shelfH / 2;
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(shelfW, shelfH, shelfD), woodM);
        shelf.position.set(0, sy, 0);
        shelf.castShadow = true; shelf.receiveShadow = true;
        sg.add(shelf);

        // Books on this shelf
        const nBooks = 7 + Math.floor(Math.random() * 3);
        let bx = -shelfW / 2 + 0.04;
        for (let b = 0; b < nBooks && bx < shelfW / 2 - 0.04; b++) {
            const bw = 0.055 + Math.random() * 0.03;
            const bh = 0.26 + Math.random() * 0.08;
            const bMat = new THREE.MeshStandardMaterial({
                color: bookColors[(s * nBooks + b) % bookColors.length],
                roughness: 0.72,
                metalness: 0.0
            });
            const book = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, shelfD - 0.04), bMat);
            book.position.set(bx + bw / 2, sy + shelfH / 2 + bh / 2, 0);
            book.castShadow = true;
            sg.add(book);
            bx += bw + 0.005;
        }
    }

    group.add(sg);
    return sg;
}

// ─── PLANT ───────────────────────────────────────────────────────────────────
function buildPlant(group, x, y, z, scale = 1.0) {
    const pg = new THREE.Group();
    pg.position.set(x, y, z);

    // Pot
    const potMat = new THREE.MeshStandardMaterial({ color: 0x2a1f17, roughness: 0.7 });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * scale, 0.07 * scale, 0.16 * scale, 16), potMat);
    pot.castShadow = true;
    pg.add(pot);

    // Soil disc
    const soil = new THREE.Mesh(new THREE.CircleGeometry(0.088 * scale, 16), new THREE.MeshStandardMaterial({ color: 0x1a1208, roughness: 0.9 }));
    soil.rotation.x = -Math.PI / 2;
    soil.position.y = 0.08 * scale;
    pg.add(soil);

    // Stems + leaves
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.75, side: THREE.DoubleSide });
    const nLeaves = 6 + Math.floor(Math.random() * 4);
    for (let i = 0; i < nLeaves; i++) {
        const angle = (i / nLeaves) * Math.PI * 2 + Math.random() * 0.3;
        const len = (0.18 + Math.random() * 0.12) * scale;
        const stem = new THREE.Mesh(
            new THREE.CylinderGeometry(0.006 * scale, 0.008 * scale, len, 6),
            new THREE.MeshStandardMaterial({ color: 0x1b4332, roughness: 0.8 })
        );
        const sx = Math.cos(angle) * 0.06 * scale;
        const sz = Math.sin(angle) * 0.06 * scale;
        stem.position.set(sx, 0.08 * scale + len / 2, sz);
        stem.rotation.z = Math.cos(angle) * 0.55;
        stem.rotation.x = Math.sin(angle) * 0.55;
        pg.add(stem);

        // Leaf
        const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.12 * scale, 0.07 * scale), leafMat);
        leaf.position.set(sx + Math.cos(angle) * len * 0.46, 0.08 * scale + len, sz + Math.sin(angle) * len * 0.46);
        leaf.rotation.set(Math.random() * 0.5, angle + Math.PI / 2, Math.random() * 0.4 - 0.2);
        leaf.castShadow = true;
        pg.add(leaf);
    }

    group.add(pg);
    return pg;
}

// ─── DESK LAMP ────────────────────────────────────────────────────────────────
function buildDeskLamp(group, x, y, z) {
    const lg = new THREE.Group();
    lg.position.set(x, y, z);

    const metalM = new THREE.MeshStandardMaterial({ color: 0x1c2033, metalness: 0.9, roughness: 0.2 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.015, 16), metalM);
    base.castShadow = true; lg.add(base);

    const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.22, 0.012), metalM);
    arm1.position.set(0, 0.115, 0);
    arm1.rotation.z = 0.18;
    lg.add(arm1);

    const arm2 = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.18, 0.012), metalM);
    arm2.position.set(0.044, 0.265, 0);
    arm2.rotation.z = -0.26;
    lg.add(arm2);

    // Lamp head
    const shadeM = new THREE.MeshPhysicalMaterial({ color: 0xf5f0e0, emissive: 0xfef3c7, emissiveIntensity: 0.0, roughness: 0.5, metalness: 0.3 });
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.075, 16), shadeM);
    shade.position.set(0.072, 0.335, 0);
    shade.rotation.z = Math.PI * 0.72;
    shade.castShadow = true;
    lg.add(shade);

    // Actual light
    const bulb = new THREE.PointLight(0xfff3e0, 1.1, 1.8);
    bulb.position.set(0.085, 0.31, 0);
    lg.add(bulb);

    group.add(lg);
    return lg;
}

// ─── WINDOW WITH CITY NIGHT VIEW ─────────────────────────────────────────────
function buildWindow(group, x, y, z, ry) {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.rotation.y = ry;

    const frameW = 2.1, frameH = 1.4;
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0e1118, metalness: 0.65, roughness: 0.3 });

    // Outer frame
    const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(frameW + 0.1, frameH + 0.1, 0.06), frameMat);
    outerFrame.castShadow = true;
    wg.add(outerFrame);

    // Window pane — city night view canvas
    const canvas = document.createElement('canvas');
    canvas.width  = 512;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');

    // Deep night sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 320);
    sky.addColorStop(0.0,  '#010715');
    sky.addColorStop(0.55, '#03112b');
    sky.addColorStop(1.0,  '#06183d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 320);

    // Moon
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = '#fffadc';
    ctx.beginPath(); ctx.arc(430, 55, 22, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = '#fffadc';
    ctx.beginPath(); ctx.arc(430, 55, 36, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Stars
    for (let i = 0; i < 120; i++) {
        const alpha = Math.random() * 0.65 + 0.15;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(Math.random() * 512, Math.random() * 160, Math.random() * 1.3 + 0.2, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // City skyline silhouette
    ctx.fillStyle = '#05080f';
    ctx.beginPath();
    ctx.moveTo(0, 320);
    const buildings = [
        [0, 250], [30, 200], [55, 220], [80, 170], [100, 190],
        [120, 148], [135, 165], [150, 142], [170, 158], [185, 130],
        [200, 150], [220, 125], [240, 142], [255, 118], [268, 138],
        [280, 112], [295, 132], [310, 108], [325, 128], [338, 100],
        [350, 120], [365, 95],  [380, 115], [394, 92],  [406, 110],
        [418, 90],  [430, 108], [445, 85],  [460, 102], [475, 80],
        [490, 100], [510, 90],  [512, 320]
    ];
    buildings.forEach(([bx, by]) => ctx.lineTo(bx, by));
    ctx.closePath();
    ctx.fill();

    // City window lights (yellow / white / cyan dots)
    const lightColors = ['#ffe066', '#fffde0', '#00f7ff', '#ff9900', '#66ffcc'];
    for (let i = 0; i < 280; i++) {
        const bx = Math.random() * 512;
        const by = 90 + Math.random() * 170;
        const alpha = Math.random() * 0.65 + 0.25;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = lightColors[Math.floor(Math.random() * lightColors.length)];
        ctx.fillRect(bx, by, Math.random() * 3 + 1, Math.random() * 3 + 1);
    }
    ctx.globalAlpha = 1.0;

    // Ground-level street lights (orange glow)
    const groundGrad = ctx.createLinearGradient(0, 240, 0, 320);
    groundGrad.addColorStop(0, 'rgba(255, 140, 0, 0.0)');
    groundGrad.addColorStop(1, 'rgba(255, 110, 0, 0.18)');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, 240, 512, 80);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    const pane = new THREE.Mesh(
        new THREE.PlaneGeometry(frameW - 0.06, frameH - 0.06),
        new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
    );
    pane.position.z = 0.032;
    wg.add(pane);

    // Window cross-bar
    [true, false].forEach(isH => {
        const bar = new THREE.Mesh(
            new THREE.BoxGeometry(isH ? frameW - 0.06 : 0.025, isH ? 0.025 : frameH - 0.06, 0.038),
            frameMat
        );
        bar.position.z = 0.028;
        wg.add(bar);
    });

    // Subtle warm glow from window
    const windowGlow = new THREE.PointLight(0x4488cc, 0.55, 3.0);
    windowGlow.position.set(0, 0, 0.5);
    wg.add(windowGlow);

    // Curtains
    const curtainMat = new THREE.MeshStandardMaterial({
        color: 0x1a1a2e,
        roughness: 0.88,
        metalness: 0.0,
        side: THREE.DoubleSide
    });
    [-1.18, 1.18].forEach((cx, idx) => {
        const curtain = new THREE.Mesh(new THREE.PlaneGeometry(0.32, frameH + 0.1), curtainMat);
        curtain.position.set(cx, 0, 0.038);
        curtain.rotation.y = idx === 0 ? 0.18 : -0.18;
        wg.add(curtain);
    });

    group.add(wg);
    return wg;
}

// ─── LED STRIP ────────────────────────────────────────────────────────────────
function buildLEDStrip(group, x, y, z, length, axis = 'x', color = 0x3b82f6) {
    const geo = new THREE.BoxGeometry(
        axis === 'x' ? length : 0.015,
        0.012,
        axis === 'z' ? length : 0.015
    );
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 });
    const strip = new THREE.Mesh(geo, mat);
    strip.position.set(x, y, z);
    group.add(strip);

    const light = new THREE.PointLight(color, 0.45, 1.8);
    light.position.set(x, y, z);
    group.add(light);

    return strip;
}

// ─── CLOCK ────────────────────────────────────────────────────────────────────
function buildDeskClock(group, x, y, z) {
    const cg = new THREE.Group();
    cg.position.set(x, y, z);

    const faceMat = new THREE.MeshPhysicalMaterial({ color: 0x0d1020, metalness: 0.3, roughness: 0.5, clearcoat: 0.8 });
    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x1c2033, metalness: 0.9, roughness: 0.2 });

    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.014, 32), bezelMat);
    bezel.rotation.x = Math.PI / 2;
    bezel.castShadow = true;
    cg.add(bezel);

    const face = new THREE.Mesh(new THREE.CircleGeometry(0.034, 32), faceMat);
    face.position.z = 0.008;
    cg.add(face);

    const standMat = new THREE.MeshStandardMaterial({ color: 0x1c2033, metalness: 0.85, roughness: 0.25 });
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.014, 0.055, 12), standMat);
    stand.position.set(0, -0.038, -0.012);
    stand.rotation.x = 0.4;
    cg.add(stand);

    group.add(cg);
    return cg;
}

// ─── HEADPHONES ───────────────────────────────────────────────────────────────
function buildHeadphones(group, x, y, z, ry = 0) {
    const hg = new THREE.Group();
    hg.position.set(x, y, z);
    hg.rotation.y = ry;

    const bandMat = new THREE.MeshPhysicalMaterial({ color: 0x0e1120, metalness: 0.75, roughness: 0.3, clearcoat: 0.6 });
    const padMat  = new THREE.MeshStandardMaterial({ color: 0x0a0c14, roughness: 0.65 });

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.011, 8, 24, Math.PI), bandMat);
    band.rotation.x = Math.PI / 2;
    band.castShadow = true;
    hg.add(band);

    [-0.065, 0.065].forEach(ex => {
        const earCup = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.022, 20), padMat);
        earCup.rotation.z = Math.PI / 2;
        earCup.position.set(ex, 0, 0);
        earCup.castShadow = true;
        hg.add(earCup);
    });

    group.add(hg);
    return hg;
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ═══════════════════════════════════════════════════════════════════════════════
export function buildDeveloperRoom(group) {
    const halfW = ROOM_W / 2;
    const halfD = ROOM_D / 2;

    // ── MATERIALS ─────────────────────────────────────────────────────────────
    // Floor — dark wood planks with subtle grain
    const floorCanvas = document.createElement('canvas');
    floorCanvas.width = 512; floorCanvas.height = 512;
    const fCtx = floorCanvas.getContext('2d');
    // Base dark wood color
    fCtx.fillStyle = '#14100a';
    fCtx.fillRect(0, 0, 512, 512);
    // Plank lines
    fCtx.strokeStyle = 'rgba(255, 200, 150, 0.06)';
    fCtx.lineWidth = 1.5;
    for (let i = 0; i < 512; i += 42) {
        fCtx.beginPath(); fCtx.moveTo(i, 0); fCtx.lineTo(i, 512); fCtx.stroke();
    }
    for (let i = 0; i < 512; i += 128) {
        fCtx.beginPath(); fCtx.moveTo(0, i); fCtx.lineTo(512, i); fCtx.stroke();
    }
    // Subtle warm grain
    for (let i = 0; i < 1200; i++) {
        fCtx.globalAlpha = Math.random() * 0.025;
        fCtx.strokeStyle = `rgba(200,140,80,1)`;
        fCtx.lineWidth = 0.5;
        const fy = Math.random() * 512;
        fCtx.beginPath(); fCtx.moveTo(0, fy); fCtx.lineTo(512, fy + (Math.random()-0.5)*6); fCtx.stroke();
    }
    const floorTex = new THREE.CanvasTexture(floorCanvas);
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(5, 5);
    floorTex.colorSpace = THREE.SRGBColorSpace;

    const floorMat = new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.78,
        metalness: 0.02
    });

    // Wall material — dark charcoal
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x0e1018, roughness: 0.9, metalness: 0.0 });
    const wallAccentMat = new THREE.MeshStandardMaterial({ color: 0x1a2035, roughness: 0.85, metalness: 0.05 });

    // Ceiling — matte dark
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0x0a0b10, roughness: 0.95, metalness: 0.0 });

    // ── FLOOR ─────────────────────────────────────────────────────────────────
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_D), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, FLOOR_Y, 0);
    floor.receiveShadow = true;
    group.add(floor);

    // ── CEILING ───────────────────────────────────────────────────────────────
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_D), ceilMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, CEIL_Y, 0);
    ceiling.receiveShadow = true;
    group.add(ceiling);

    // Ceiling recessed light panels (3 strips)
    for (let i = -1; i <= 1; i++) {
        const ceilLight = new THREE.Mesh(
            new THREE.PlaneGeometry(0.12, 2.0),
            new THREE.MeshBasicMaterial({ color: 0xfff8e8, transparent: true, opacity: 0.55 })
        );
        ceilLight.rotation.x = Math.PI / 2;
        ceilLight.position.set(i * 1.6, CEIL_Y - 0.001, 0);
        group.add(ceilLight);

        const ceilPL = new THREE.PointLight(0xfff5e0, 0.75, 4.0);
        ceilPL.position.set(i * 1.6, CEIL_Y - 0.08, 0);
        group.add(ceilPL);
    }

    // ── WALLS ─────────────────────────────────────────────────────────────────
    // Back wall (behind character, +Z direction = back of room)
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_H), wallMat);
    backWall.position.set(0, FLOOR_Y + ROOM_H / 2, halfD);
    backWall.rotation.y = Math.PI;
    backWall.receiveShadow = true;
    group.add(backWall);

    // Front wall (facing user camera, -Z)
    const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_H), wallMat);
    frontWall.position.set(0, FLOOR_Y + ROOM_H / 2, -halfD);
    frontWall.receiveShadow = true;
    group.add(frontWall);

    // Left wall (+X)
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_D, ROOM_H), wallMat);
    leftWall.position.set(halfW, FLOOR_Y + ROOM_H / 2, 0);
    leftWall.rotation.y = -Math.PI / 2;
    leftWall.receiveShadow = true;
    group.add(leftWall);

    // Right wall (-X)
    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_D, ROOM_H), wallMat);
    rightWall.position.set(-halfW, FLOOR_Y + ROOM_H / 2, 0);
    rightWall.rotation.y = Math.PI / 2;
    rightWall.receiveShadow = true;
    group.add(rightWall);

    // ── WALL ACCENT TRIM (skirting board + dado rail) ─────────────────────────
    const skirtH = 0.09;
    const skirtMat = new THREE.MeshStandardMaterial({ color: 0x1c2238, metalness: 0.55, roughness: 0.4 });

    // Skirting boards along all 4 walls
    [
        { w: ROOM_W, z: halfD - 0.005,  ry: 0 },
        { w: ROOM_W, z: -halfD + 0.005, ry: Math.PI },
        { w: ROOM_D, z: 0, rx_offset: halfW - 0.005,  ry: -Math.PI / 2 },
        { w: ROOM_D, z: 0, rx_offset: -halfW + 0.005, ry: Math.PI / 2 }
    ].forEach(({ w, z, ry: wallRy, rx_offset }) => {
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(w, skirtH, 0.015), skirtMat);
        if (rx_offset !== undefined) {
            skirt.position.set(rx_offset, FLOOR_Y + skirtH / 2, 0);
        } else {
            skirt.position.set(0, FLOOR_Y + skirtH / 2, z);
        }
        skirt.rotation.y = wallRy;
        skirt.receiveShadow = true;
        group.add(skirt);
    });

    // Dado rail
    const dadoH = 0.9;
    const dadoMat = new THREE.MeshStandardMaterial({ color: 0x232840, metalness: 0.5, roughness: 0.45 });
    [
        { w: ROOM_W, z: halfD - 0.005, ry: 0 },
        { w: ROOM_W, z: -halfD + 0.005, ry: Math.PI }
    ].forEach(({ w, z, ry: wallRy }) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, 0.025), dadoMat);
        rail.position.set(0, FLOOR_Y + dadoH, z);
        rail.rotation.y = wallRy;
        group.add(rail);
    });

    // ── WINDOW (right wall, -X) ───────────────────────────────────────────────
    buildWindow(group, -halfW + 0.04, FLOOR_Y + 1.9, 1.2, Math.PI / 2);

    // ── MARVEL POSTERS ────────────────────────────────────────────────────────
    // Big Avengers poster — back wall, center-top
    bigPoster(group,
        'AVENGERS', 'IRON MAN', 'THOR', 'CAP', 'SPIDER',
        0, FLOOR_Y + 2.4, halfD - 0.02, Math.PI
    );

    // Spider-Man — left wall (+X), near bookshelf
    poster(group, 'Spider-Man', 0xa00000, 0x000066,
        halfW - 0.04, FLOOR_Y + 2.1, 2.5, -Math.PI / 2
    );

    // Iron Man — right wall (-X), above desk side
    poster(group, 'Iron Man', 0xb22000, 0xc8820a,
        -halfW + 0.04, FLOOR_Y + 2.1, 2.5, Math.PI / 2, 0.52, 0.72
    );

    // Captain America — back wall left
    poster(group, 'Cap', 0x003c8f, 0xb22222,
        -1.9, FLOOR_Y + 1.8, halfD - 0.015, Math.PI, 0.46, 0.60
    );

    // Thor — back wall right
    poster(group, 'Thor', 0x003366, 0x888800,
        2.0, FLOOR_Y + 1.8, halfD - 0.015, Math.PI, 0.46, 0.60
    );

    // ── BOOKSHELF (left wall, +X) ─────────────────────────────────────────────
    buildBookshelf(group, halfW - 0.18, FLOOR_Y + 0.9, -1.8, -Math.PI / 2);

    // ── WINDOW SIDE DECOR — small plant on sill ───────────────────────────────
    buildPlant(group, -halfW + 0.35, FLOOR_Y + 0.14, 0.75, 0.75);

    // Plant on floor corner (back-left)
    buildPlant(group, halfW - 0.6, FLOOR_Y + 0.08, halfD - 0.5, 1.0);

    // Small plant on desk right edge — added to scene at desk level
    buildPlant(group, 0.72, -0.08, -0.0, 0.42);

    // ── DESK ACCESSORIES (scene-level positions, coexist with workstation) ────
    buildDeskLamp(group, -0.52, -0.18, -0.05);
    buildDeskClock(group, 0.56, -0.14, 0.14);
    buildHeadphones(group, -0.56, -0.17, 0.0, 0.5);

    // ── RGB LED STRIP (behind desk, low along back wall) ─────────────────────
    buildLEDStrip(group, 0, FLOOR_Y + 0.08, halfD - 0.12, ROOM_W * 0.6, 'x', 0x1d4ed8);
    // Ceiling edge LED strip
    buildLEDStrip(group, 0, CEIL_Y - 0.08, halfD - 0.06, ROOM_W * 0.5, 'x', 0x2563eb);
    // Desk-back LED (glow behind monitors)
    buildLEDStrip(group, 0, -0.05, 0.56, 1.8, 'x', 0x3b82f6);

    // ── CORNER DETAILS ────────────────────────────────────────────────────────
    // Small floating shelf with tech collectibles (right wall)
    const shelfMat2 = woodMat(0x2d2112, 0.8);
    const smallShelf = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.016, 0.18), shelfMat2);
    smallShelf.position.set(-halfW + 0.1, FLOOR_Y + 1.2, -1.4);
    smallShelf.rotation.y = Math.PI / 2;
    group.add(smallShelf);

    // Collectible on small shelf (small cube figurine)
    const figureMat = new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.5, metalness: 0.3 });
    const figure = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.085, 0.045), figureMat);
    figure.position.set(-halfW + 0.12, FLOOR_Y + 1.26, -1.4);
    figure.rotation.y = 0.4;
    figure.castShadow = true;
    group.add(figure);

    // ── AMBIENT ROOM LIGHTS ───────────────────────────────────────────────────
    // Warm overhead ambient from ceiling
    const ambWarm = new THREE.PointLight(0xfff0d8, 0.6, 7.0);
    ambWarm.position.set(0, CEIL_Y - 0.1, 0);
    group.add(ambWarm);

    // Blue ambient from window wall
    const ambCool = new THREE.PointLight(0x1e3a8a, 0.4, 5.5);
    ambCool.position.set(-halfW + 0.5, FLOOR_Y + 1.9, 1.5);
    group.add(ambCool);

    // Soft hemisphere to lift shadows inside room
    const hemi = new THREE.HemisphereLight(0x1e2d4a, 0x0a0d14, 0.38);
    group.add(hemi);

    return {
        floor,
        ceiling,
        backWall,
        frontWall,
        leftWall,
        rightWall
    };
}
