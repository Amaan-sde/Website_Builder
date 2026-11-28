import * as THREE from 'three';
import { wallpaperManager } from './wallpaperManager';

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

// ─── BOOKSHELF (PREMIUM ARCHITECTURAL DEVELOPER LIBRARY) ──────────────────────
function buildBookshelf(group, x, y, z, ry) {
    const sg = new THREE.Group();
    sg.position.set(x, y, z);
    sg.rotation.y = ry;

    // Materials
    const woodM = new THREE.MeshStandardMaterial({
        color: 0x362517, // Rich American Walnut
        roughness: 0.65,
        metalness: 0.05
    });
    const backPanelMat = new THREE.MeshStandardMaterial({
        color: 0x161a26, // Deep architectural graphite
        roughness: 0.85,
        metalness: 0.08
    });
    const pageMat = new THREE.MeshStandardMaterial({
        color: 0xf5eedb, // Archival warm ivory paper edges
        roughness: 0.92,
        metalness: 0.0
    });
    const goldAccentMat = new THREE.MeshStandardMaterial({
        color: 0xcca43b, // Gold foil spine embossing
        roughness: 0.28,
        metalness: 0.90
    });
    const silverAccentMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8, // Silver foil spine embossing
        roughness: 0.25,
        metalness: 0.85
    });

    const shelfW = 1.12;
    const shelfD = 0.28;
    const shelfH = 0.024;
    const nShelves = 4;
    const shelfSpacing = 0.48;
    const totalH = nShelves * shelfSpacing + 0.12;

    // Outer frame — side panels
    [-shelfW / 2, shelfW / 2].forEach(sx => {
        const sidePanel = new THREE.Mesh(
            new THREE.BoxGeometry(0.026, totalH, shelfD),
            woodM
        );
        sidePanel.position.set(sx, totalH / 2, 0);
        sidePanel.castShadow = true;
        sidePanel.receiveShadow = true;
        sg.add(sidePanel);
    });

    // Top crown board & bottom base board
    [0.012, totalH - 0.012].forEach(by => {
        const board = new THREE.Mesh(
            new THREE.BoxGeometry(shelfW + 0.026, 0.026, shelfD + 0.01),
            woodM
        );
        board.position.set(0, by, 0);
        board.castShadow = true;
        board.receiveShadow = true;
        sg.add(board);
    });

    // Back architectural backing panel
    const back = new THREE.Mesh(
        new THREE.BoxGeometry(shelfW, totalH, 0.014),
        backPanelMat
    );
    back.position.set(0, totalH / 2, -shelfD / 2 + 0.007);
    back.receiveShadow = true;
    sg.add(back);

    // Book color palettes
    const paletteTech = [0x1e3a5f, 0x0f2942, 0x1e293b, 0x164e63, 0x0c4a6e, 0x312e81]; // Navy / Slate
    const paletteLeather = [0x451a1a, 0x1c3829, 0x3b2a1a, 0x4c1d38, 0x1e3a4c]; // Rich leather burgundy / emerald
    const paletteModern = [0x1e293b, 0x0f172a, 0x27272a, 0x3f3f46, 0x1e3a8a];

    // Helper: Create an individual realistic hardcover book
    function createDetailedBook(w, h, d, coverColor, isGold = true, tiltZ = 0) {
        const bg = new THREE.Group();
        const coverM = new THREE.MeshStandardMaterial({
            color: coverColor,
            roughness: 0.62,
            metalness: 0.06
        });

        // 1. Outer Cover Wrap (slightly larger than pages)
        const cover = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), coverM);
        cover.castShadow = true;
        cover.receiveShadow = true;
        bg.add(cover);

        // 2. Realistic Page Block (inset slightly on front and sides)
        const pages = new THREE.Mesh(
            new THREE.BoxGeometry(w - 0.006, h - 0.012, d - 0.014),
            pageMat
        );
        pages.position.set(0, 0, 0.006);
        bg.add(pages);

        // 3. Gold/Silver spine embossing line
        const foilMat = isGold ? goldAccentMat : silverAccentMat;
        const spineLine = new THREE.Mesh(
            new THREE.BoxGeometry(w * 0.7, 0.008, 0.003),
            foilMat
        );
        spineLine.position.set(0, h * 0.28, d / 2 + 0.001);
        bg.add(spineLine);

        const spineLine2 = new THREE.Mesh(
            new THREE.BoxGeometry(w * 0.5, 0.006, 0.003),
            foilMat
        );
        spineLine2.position.set(0, -h * 0.28, d / 2 + 0.001);
        bg.add(spineLine2);

        if (tiltZ !== 0) {
            bg.rotation.z = tiltZ;
        }
        return bg;
    }

    // Iterate 4 shelves
    for (let s = 0; s < nShelves; s++) {
        const sy = s * shelfSpacing + 0.06;

        // Shelf plank
        const shelf = new THREE.Mesh(
            new THREE.BoxGeometry(shelfW, shelfH, shelfD),
            woodM
        );
        shelf.position.set(0, sy, 0);
        shelf.castShadow = true;
        shelf.receiveShadow = true;
        sg.add(shelf);

        // Integrated warm LED under-shelf glow strip (architectural accent)
        const ledStrip = new THREE.Mesh(
            new THREE.BoxGeometry(shelfW - 0.04, 0.008, 0.016),
            new THREE.MeshBasicMaterial({
                color: 0xffe4b5, // Warm ambient golden glow
                transparent: true,
                opacity: 0.80
            })
        );
        ledStrip.position.set(0, sy - shelfH / 2 - 0.004, -shelfD / 2 + 0.03);
        sg.add(ledStrip);

        const curShelfY = sy + shelfH / 2;

        if (s === 0) {
            // ── Shelf 1 (Bottom): Heavy technical folios & software architecture binders
            let bx = -shelfW / 2 + 0.08;
            for (let b = 0; b < 10 && bx < shelfW / 2 - 0.12; b++) {
                const bw = 0.045 + Math.random() * 0.025;
                const bh = 0.32 + (b % 3) * 0.025;
                const bd = shelfD - 0.04;
                const book = createDetailedBook(bw, bh, bd, paletteModern[b % paletteModern.length], b % 2 === 0);
                book.position.set(bx + bw / 2, curShelfY + bh / 2, 0);
                sg.add(book);
                bx += bw + 0.004;
            }
        } else if (s === 1) {
            // ── Shelf 2: Leather-bound collector volumes + Brass Bookend
            let bx = -shelfW / 2 + 0.08;
            // 7 standing collector volumes
            for (let b = 0; b < 7; b++) {
                const bw = 0.048 + (b % 2) * 0.015;
                const bh = 0.28 + (b % 3) * 0.02;
                const bd = shelfD - 0.05;
                const book = createDetailedBook(bw, bh, bd, paletteLeather[b % paletteLeather.length], true);
                book.position.set(bx + bw / 2, curShelfY + bh / 2, 0);
                sg.add(book);
                bx += bw + 0.004;
            }

            // Sleek brass geometric pyramid bookend
            const bookendMat = new THREE.MeshStandardMaterial({
                color: 0xcca43b,
                metalness: 0.95,
                roughness: 0.18
            });
            const bookend = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.12, 4), bookendMat);
            bookend.position.set(bx + 0.06, curShelfY + 0.06, 0);
            bookend.rotation.y = Math.PI / 4;
            bookend.castShadow = true;
            sg.add(bookend);

            // Horizontal stack of 3 design books on the right
            const stackX = shelfW / 2 - 0.22;
            const stackColors = [0x0f172a, 0x1e3a5f, 0x334155];
            for (let k = 0; k < 3; k++) {
                const hBook = createDetailedBook(0.24, 0.04, 0.20, stackColors[k], true);
                hBook.rotation.z = Math.PI / 2;
                hBook.position.set(stackX, curShelfY + 0.02 + k * 0.042, 0);
                sg.add(hBook);
            }

            // Miniature ceramic potted succulent on top of horizontal stack
            const potMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });
            const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.06, 16), potMat);
            pot.position.set(stackX, curShelfY + 0.02 + 3 * 0.042 + 0.03, 0);
            pot.castShadow = true;
            sg.add(pot);

            const plantMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.65 });
            const plantTop = new THREE.Mesh(new THREE.DodecahedronGeometry(0.028), plantMat);
            plantTop.position.set(stackX, curShelfY + 0.02 + 3 * 0.042 + 0.07, 0);
            sg.add(plantTop);

        } else if (s === 2) {
            // ── Shelf 3: Tech Engineering & AI (With natural leaning books)
            let bx = -shelfW / 2 + 0.08;
            for (let b = 0; b < 8; b++) {
                const bw = 0.042 + Math.random() * 0.02;
                const bh = 0.26 + Math.random() * 0.05;
                const bd = shelfD - 0.04;
                const book = createDetailedBook(bw, bh, bd, paletteTech[b % paletteTech.length], b % 2 === 0);
                book.position.set(bx + bw / 2, curShelfY + bh / 2, 0);
                sg.add(book);
                bx += bw + 0.004;
            }

            // 2 Natural leaning books resting against the standing group
            const leanBook1 = createDetailedBook(0.048, 0.29, shelfD - 0.04, 0x1e40af, true, 0.24);
            leanBook1.position.set(bx + 0.06, curShelfY + 0.13, 0);
            sg.add(leanBook1);

            const leanBook2 = createDetailedBook(0.042, 0.27, shelfD - 0.04, 0x0f766e, false, 0.26);
            leanBook2.position.set(bx + 0.11, curShelfY + 0.12, 0);
            sg.add(leanBook2);

        } else {
            // ── Shelf 4 (Top): Curated AI & Future Tech collection
            let bx = -shelfW / 2 + 0.10;
            for (let b = 0; b < 11 && bx < shelfW / 2 - 0.10; b++) {
                const bw = 0.038 + (b % 3) * 0.015;
                const bh = 0.23 + (b % 4) * 0.025;
                const bd = shelfD - 0.05;
                const book = createDetailedBook(bw, bh, bd, paletteModern[b % paletteModern.length], true);
                book.position.set(bx + bw / 2, curShelfY + bh / 2, 0);
                sg.add(book);
                bx += bw + 0.005;
            }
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

    // Actual light - warm task light directly on desk surface (1 of 5 allowed scene lights)
    const bulb = new THREE.PointLight(0xfff3e0, 0.85, 2.0);
    bulb.position.set(0.085, 0.31, 0);
    lg.add(bulb);

    group.add(lg);
    return lg;
}

// ─── WINDOW WITH PHOTOREALISTIC DEEP SPACE VISTA ─────────────────────────────
function buildWindow(group, x, y, z, ry) {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.rotation.y = ry;

    const frameW = 2.1, frameH = 1.4;
    const frameMat = new THREE.MeshStandardMaterial({
        color: 0x141824, // Sleek observatory dark titanium
        metalness: 0.85,
        roughness: 0.22
    });

    // Outer frame
    const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(frameW + 0.1, frameH + 0.1, 0.06), frameMat);
    outerFrame.castShadow = false;
    wg.add(outerFrame);

    // 1. High-resolution photorealistic Deep Space Vista (JWST/Hubble cosmos)
    const spaceTex = new THREE.TextureLoader().load('/textures/space_window.jpg');
    spaceTex.colorSpace = THREE.SRGBColorSpace;
    spaceTex.generateMipmaps = true;
    spaceTex.minFilter = THREE.LinearMipmapLinearFilter;

    const spacePane = new THREE.Mesh(
        new THREE.PlaneGeometry(frameW - 0.04, frameH - 0.04),
        new THREE.MeshBasicMaterial({
            map: spaceTex,
            toneMapped: false
        })
    );
    spacePane.position.z = 0.024;
    wg.add(spacePane);

    // 2. Physical glass overlay catching subtle room specular highlights & depth
    const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transmission: 0.94,
        opacity: 0.16,
        transparent: true,
        roughness: 0.05,
        metalness: 0.10,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08
    });
    const glassPane = new THREE.Mesh(
        new THREE.PlaneGeometry(frameW - 0.04, frameH - 0.04),
        glassMat
    );
    glassPane.position.z = 0.034;
    wg.add(glassPane);

    // 3. Slender architectural observatory mullions
    [true, false].forEach(isH => {
        const bar = new THREE.Mesh(
            new THREE.BoxGeometry(isH ? frameW - 0.04 : 0.016, isH ? 0.016 : frameH - 0.04, 0.032),
            frameMat
        );
        bar.position.z = 0.036;
        wg.add(bar);
    });

    // 4. Subtle ambient cosmic cyan glow strip on window sill
    const cosmicGlow = new THREE.Mesh(
        new THREE.BoxGeometry(frameW - 0.04, 0.008, 0.02),
        new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.65
        })
    );
    cosmicGlow.position.set(0, -frameH / 2 + 0.015, 0.038);
    wg.add(cosmicGlow);

    // 5. Sleek modern deep indigo studio curtains
    const curtainMat = new THREE.MeshStandardMaterial({
        color: 0x141829,
        roughness: 0.85,
        metalness: 0.05,
        side: THREE.DoubleSide
    });
    [-1.16, 1.16].forEach((cx, idx) => {
        const curtain = new THREE.Mesh(new THREE.PlaneGeometry(0.30, frameH + 0.1), curtainMat);
        curtain.position.set(cx, 0, 0.038);
        curtain.rotation.y = idx === 0 ? 0.16 : -0.16;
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

    // ── ARCHITECTURAL STUDIO WALL MATERIAL (HIGH CONTRAST FOR POSTERS) ────────
    // Create rich architectural slate canvas with subtle vertical acoustic fluting & fine micro-grain
    const wallCanvas = document.createElement('canvas');
    wallCanvas.width = 512;
    wallCanvas.height = 512;
    const wCtx = wallCanvas.getContext('2d');

    // Base architectural studio slate with subtle deep sapphire warmth
    wCtx.fillStyle = '#222738';
    wCtx.fillRect(0, 0, 512, 512);

    // Subtle architectural vertical slat lines
    for (let x = 0; x < 512; x += 32) {
        // Slat shadow line
        wCtx.fillStyle = 'rgba(8, 12, 20, 0.50)';
        wCtx.fillRect(x, 0, 2, 512);
        // Slat subtle highlight
        wCtx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        wCtx.fillRect(x + 2, 0, 1, 512);
    }
    // Fine architectural plaster/micro-texture
    for (let i = 0; i < 2800; i++) {
        wCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.035)';
        wCtx.fillRect(Math.random() * 512, Math.random() * 512, 1.5, 1.5);
    }
    const wallTex = new THREE.CanvasTexture(wallCanvas);
    wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
    wallTex.repeat.set(6, 3);
    wallTex.colorSpace = THREE.SRGBColorSpace;

    // Modern studio wall material — gives high-contrast gallery separation for all poster frames
    const wallMat = new THREE.MeshStandardMaterial({
        color: 0x242a3c,
        map: wallTex,
        roughness: 0.76,
        metalness: 0.08
    });
    const wallAccentMat = new THREE.MeshStandardMaterial({
        color: 0x2b334a,
        roughness: 0.70,
        metalness: 0.12
    });

    // Ceiling — matte dark
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0x0c0e15, roughness: 0.95, metalness: 0.0 });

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
    const skirtMat = new THREE.MeshStandardMaterial({ color: 0x161a26, metalness: 0.80, roughness: 0.28 });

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
    const dadoMat = new THREE.MeshStandardMaterial({ color: 0x2a3248, metalness: 0.75, roughness: 0.32 });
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

    // ─── COMPLETE 360° PERSONAL WALLPAPER GALLERY (15 SUPPLIED + 5 PRESERVED) ───
    // Centrally managed via WallpaperManager with categorized groupings across all 4 walls:
    // Front Wall: Cricket Legends (Virat Kohli & AB de Villiers)
    // Back Wall: Lionel Messi GOAT Suite & Marvel Heroes
    // Left Wall: Harry Potter & Hogwarts Magical Study (beside Bookshelf)
    // Right Wall: Pixar Cars & Disney Animation (beside City Window)
    wallpaperManager.mountAllToGroup(group);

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
    return {
        floor,
        ceiling,
        backWall,
        frontWall,
        leftWall,
        rightWall
    };
}
