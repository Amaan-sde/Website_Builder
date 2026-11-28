import * as THREE from 'three';

/**
 * CharacterOutfitPainter
 * Clean UV-island outfit transformation converting the businessman suit & tie
 * into an authentic Silicon Valley AI engineer wardrobe:
 * - Preserves 100% of face, pores, eyebrows, hair (u <= 0.655), beard, mouth, and hands
 * - Replaces entire white dress collar & striped tie cleanly with matte obsidian T-shirt (#101218)
 * - Converts suit jacket, pinstripes, buttons & white cuffs into deep matte slate-navy cotton hoodie
 * - Flattens dress-tie ridges from normalMap so chest fabric shades smoothly
 */
export function convertSuitToDeveloperHoodie(originalMap, originalNormalMap) {
    if (!originalMap || !originalMap.image) {
        return { map: originalMap, normalMap: originalNormalMap };
    }

    const img = originalMap.image;
    const w = img.width || 1024;
    const h = img.height || 1024;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);

    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    const fabricGrain = (x, y) => {
        const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        return (n - Math.floor(n)) - 0.5;
    };

    const inBox = (u, v, minU, maxU, minV, maxV) =>
        u >= minU && u <= maxU && v >= minV && v <= maxV;

    for (let y = 0; y < h; y++) {
        const v = y / h;
        for (let x = 0; x < w; x++) {
            const u = x / w;
            const idx = (y * w + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];

            // Protect teeth / gums / mouth interior UV islands strictly
            // Right-edge mouth island starts at u >= 0.956 (shirt collar tips sit at u = 0.940..0.955)
            const lumaRaw = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            const isNeutralBright = lumaRaw > 0.45 && Math.max(r, g, b) - Math.min(r, g, b) < 35;
            const isMouthIsland =
                inBox(u, v, 0.56, 0.87, 0.40, 0.46) ||
                inBox(u, v, 0.23, 0.53, 0.92, 1.00) ||
                inBox(u, v, 0.18, 0.28, 0.72, 0.99) ||
                inBox(u, v, 0.00, 0.08, 0.75, 0.99) ||
                (inBox(u, v, 0.08, 0.25, 0.49, 0.62) && !isNeutralBright && lumaRaw < 0.45) ||
                inBox(u, v, 0.86, 1.00, 0.00, 0.14) ||
                (inBox(u, v, 0.956, 1.00, 0.680, 0.785) && !isNeutralBright) ||
                (inBox(u, v, 0.945, 0.956, 0.700, 0.748) && r > g + 25);
            if (isMouthIsland) continue;

            const luma = lumaRaw;
            const isWarmSkin = r > g + 14 && g > b + 8 && (r - b) > 26 && luma > 0.34;
            const weave = fabricGrain(x, y) * 4.5;

            // 1. Neck Dress Collar + Chest V Dress Shirt & Striped Tie -> Matte Obsidian T-Shirt (#101218)
            const inNeckCollar = inBox(u, v, 0.075, 0.575, 0.398, 0.548);
            const inChestTie = inBox(u, v, 0.835, 0.960, 0.662, 0.795);

            if ((inNeckCollar || inChestTie) && !isWarmSkin) {
                // Uniform rich matte obsidian inner T-shirt (#101218) eliminating all white collar & striped tie
                const softFold = 0.78 + Math.min(0.35, luma) * 0.28;
                data[idx] = Math.max(10, Math.min(30, Math.round(16 * softFold + weave)));
                data[idx + 1] = Math.max(11, Math.min(32, Math.round(18 * softFold + weave)));
                data[idx + 2] = Math.max(14, Math.min(40, Math.round(24 * softFold + weave)));
                continue;
            }

            // 2. Jacket Torso & Sleeves -> Understated Deep Matte Navy-Slate Cotton Hoodie
            // CRITICAL: start top sleeve at u >= 0.662 so right-side head hair (ending at ~0.65) stays 100% untouched!
            const inSleeveTop = inBox(u, v, 0.662, 0.84, 0.135, 0.405);
            const inSleeveBottom = inBox(u, v, 0.04, 0.245, 0.735, 1.00);
            const inJacketTorso = inBox(u, v, 0.275, 1.00, 0.455, 1.00);

            if (inSleeveTop || inSleeveBottom || inJacketTorso) {
                if (isWarmSkin || (r > 120 && g < 80 && b < 80)) continue;

                const isTopCuff = inBox(u, v, 0.662, 0.80, 0.135, 0.165);
                const isBotCuff = inBox(u, v, 0.075, 0.21, 0.735, 0.770);

                // Smooth natural fabric fold shading (eliminates suit buttons & contrasty black seam streaks)
                const smoothFold = 0.78 + Math.min(0.45, Math.max(0.0, luma)) * 0.95;

                if (isTopCuff || isBotCuff) {
                    const rib = Math.sin(x * 1.3) * 3.5;
                    data[idx] = Math.max(14, Math.round(22 + rib));
                    data[idx + 1] = Math.max(20, Math.round(30 + rib));
                    data[idx + 2] = Math.max(36, Math.round(54 + rib));
                } else {
                    // Rich understated Midnight Navy-Slate Hoodie (#1b2540) — realistic matte streetwear fabric
                    data[idx] = Math.max(14, Math.min(64, Math.round(28 * smoothFold + weave)));
                    data[idx + 1] = Math.max(20, Math.min(82, Math.round(38 * smoothFold + weave)));
                    data[idx + 2] = Math.max(36, Math.min(126, Math.round(68 * smoothFold + weave * 1.1)));
                }
            }
        }
    }

    ctx.putImageData(imgData, 0, 0);

    // Subtle Center Hoodie Seam & Pouch Pocket Trim on Torso UV
    ctx.strokeStyle = 'rgba(10, 14, 24, 0.42)';
    ctx.lineWidth = Math.max(2, Math.round(w * 0.0035));
    ctx.beginPath();
    ctx.moveTo(w * 0.56, h * 0.725);
    ctx.lineTo(w * 0.86, h * 0.725);
    ctx.stroke();

    const newMap = new THREE.CanvasTexture(canvas);
    newMap.colorSpace = THREE.SRGBColorSpace;
    newMap.flipY = false;
    newMap.anisotropy = 4;
    newMap.needsUpdate = true;

    let newNormal = originalNormalMap;
    if (originalNormalMap && originalNormalMap.image) {
        const nImg = originalNormalMap.image;
        const nw = nImg.width || 1024;
        const nh = nImg.height || 1024;
        const nCanvas = document.createElement('canvas');
        nCanvas.width = nw;
        nCanvas.height = nh;
        const nCtx = nCanvas.getContext('2d');
        nCtx.drawImage(nImg, 0, 0, nw, nh);

        // Flatten suit lapel & tie creases completely across collar + front chest opening
        nCtx.fillStyle = 'rgba(128, 128, 255, 0.95)';
        nCtx.fillRect(nw * 0.075, nh * 0.398, nw * 0.50, nh * 0.155);
        nCtx.fillRect(nw * 0.72, nh * 0.58, nw * 0.228, nh * 0.26);
        nCtx.fillRect(nw * 0.66, nh * 0.135, nw * 0.18, nh * 0.045);
        nCtx.fillRect(nw * 0.04, nh * 0.73, nw * 0.20, nh * 0.05);

        newNormal = new THREE.CanvasTexture(nCanvas);
        newNormal.colorSpace = THREE.NoColorSpace;
        newNormal.flipY = false;
        newNormal.anisotropy = 4;
        newNormal.needsUpdate = true;
    }

    return { map: newMap, normalMap: newNormal };
}
