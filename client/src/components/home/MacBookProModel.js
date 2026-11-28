import * as THREE from 'three';

/**
 * Helper to create a rounded rectangle THREE.Shape centered at (0,0).
 */
function createRoundedRectShape(width, height, radius) {
    const shape = new THREE.Shape();
    const x = -width / 2;
    const y = -height / 2;
    shape.moveTo(x + radius, y);
    shape.lineTo(x + width - radius, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + radius);
    shape.lineTo(x + width, y + height - radius);
    shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    shape.lineTo(x + radius, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y, x + radius, y);
    return shape;
}

/**
 * buildMacBookPro
 * Constructs a scaled Apple MacBook Pro 16" Space Black workstation laptop
 * with accurate proportions (35.5cm × 24.8cm chassis), chamfered unibody aluminum,
 * Force Touch trackpad, 78 instanced backlit keycaps, hinge clutch, camera notch,
 * and crisp Liquid Retina XDR display surface.
 *
 * Returns { group, screenMesh, lidGroup, keyboardGlowMat, screenAnchor }
 */
export function buildMacBookPro(screenTexture, scale = 1.65) {
    const root = new THREE.Group();
    root.scale.setScalar(scale); // scaled cleanly for desk visibility in WebGL viewport

    // Real-world proportions in meters (0.356m wide x 0.248m deep x 0.014m base thickness)
    const W = 0.356;
    const D = 0.248;
    const BASE_H = 0.0115;
    const LID_H = 0.0042;
    const CORNER_R = 0.012;

    // Materials
    const spaceBlackAluminum = new THREE.MeshPhysicalMaterial({
        color: 0x181a22,
        metalness: 0.82,
        roughness: 0.52, // Authentic Space Black anodized matte finish prevents harsh glare hotspots
        clearcoat: 0.08,
        clearcoatRoughness: 0.55,
        envMapIntensity: 0.45
    });

    const darkAnodized = new THREE.MeshStandardMaterial({
        color: 0x0d0e13,
        metalness: 0.75,
        roughness: 0.45
    });

    const matteKeycapMat = new THREE.MeshStandardMaterial({
        color: 0x111218,
        roughness: 0.65,
        metalness: 0.1
    });

    const trackpadGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0x191c24,
        metalness: 0.25,
        roughness: 0.18,
        clearcoat: 0.9,
        clearcoatRoughness: 0.08
    });

    const screenGlassBezelMat = new THREE.MeshPhysicalMaterial({
        color: 0x040508,
        metalness: 0.1,
        roughness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04
    });

    // -------------------------------------------------------------
    // 1. Bottom Aluminum Unibody Chassis
    // -------------------------------------------------------------
    const baseShape = createRoundedRectShape(W, D, CORNER_R);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
        depth: BASE_H - 0.002,
        bevelEnabled: true,
        bevelThickness: 0.0015,
        bevelSize: 0.0015,
        bevelSegments: 3
    });
    baseGeo.rotateX(Math.PI / 2);
    const baseMesh = new THREE.Mesh(baseGeo, spaceBlackAluminum);
    baseMesh.position.y = BASE_H;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    root.add(baseMesh);

    // Subtle rubber feet under bottom case
    const footGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.002, 12);
    const footMat = new THREE.MeshStandardMaterial({ color: 0x050507, roughness: 0.95 });
    [
        [-W * 0.4, -D * 0.4],
        [W * 0.4, -D * 0.4],
        [-W * 0.4, D * 0.4],
        [W * 0.4, D * 0.4]
    ].forEach(([fx, fz]) => {
        const foot = new THREE.Mesh(footGeo, footMat);
        foot.position.set(fx, -0.001, fz);
        root.add(foot);
    });

    // Front thumb-scoop notch recess
    const notchScoop = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.003, 0.012),
        darkAnodized
    );
    notchScoop.position.set(0, BASE_H + 0.0002, D / 2 - 0.006);
    root.add(notchScoop);

    // Dual Side Speaker Grilles (Left & Right flanking keyboard)
    const grilleGeo = new THREE.PlaneGeometry(0.022, 0.118);
    const grilleMat = new THREE.MeshStandardMaterial({
        color: 0x0b0c10,
        roughness: 0.9,
        metalness: 0.2
    });
    const leftGrille = new THREE.Mesh(grilleGeo, grilleMat);
    leftGrille.rotation.x = -Math.PI / 2;
    leftGrille.position.set(-0.155, BASE_H + 0.0017, -0.036);
    root.add(leftGrille);

    const rightGrille = leftGrille.clone();
    rightGrille.position.x = 0.155;
    root.add(rightGrille);

    // -------------------------------------------------------------
    // 2. Recessed Keyboard Well + Backlight + 78 Instanced Chiclet Keycaps
    // -------------------------------------------------------------
    const kbW = 0.276;
    const kbD = 0.112;
    const kbRecess = new THREE.Mesh(
        new THREE.BoxGeometry(kbW, 0.001, kbD),
        darkAnodized
    );
    kbRecess.position.set(0, BASE_H + 0.0012, -0.038);
    root.add(kbRecess);

    // Subtle keycap ambient backlight glow plane
    const keyboardGlowMat = new THREE.MeshBasicMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.22
    });
    const kbGlowPlane = new THREE.Mesh(new THREE.PlaneGeometry(kbW - 0.006, kbD - 0.006), keyboardGlowMat);
    kbGlowPlane.rotation.x = -Math.PI / 2;
    kbGlowPlane.position.set(0, BASE_H + 0.0019, -0.038);
    root.add(kbGlowPlane);

    // Procedural MacBook Scissor-Switch Keycaps (6 rows, accurate widths)
    const keyRows = [
        [1.1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.3],     // Function row
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.4],       // Number row
        [1.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],       // QWERTY
        [1.7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.7],        // ASDF
        [2.2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.2],           // ZXCV
        [1, 1, 1, 1.3, 5.2, 1.3, 1, 1, 1]                   // Spacebar bottom row
    ];

    let totalKeys = 0;
    keyRows.forEach(r => totalKeys += r.length);

    const keyGeo = new THREE.BoxGeometry(1, 0.0022, 1);
    const keyInst = new THREE.InstancedMesh(keyGeo, matteKeycapMat, totalKeys);
    keyInst.castShadow = true;

    const unitPitch = 0.0185;
    const keyGap = 0.0018;
    const rowHeight = (kbD - 0.008) / keyRows.length;
    const dummy = new THREE.Object3D();
    let kIdx = 0;

    keyRows.forEach((row, rIdx) => {
        const totalUnits = row.reduce((a, b) => a + b, 0);
        const usableW = kbW - 0.01;
        const scaleUnit = usableW / totalUnits;
        let cursorX = -usableW / 2;
        const zPos = -0.038 - (kbD / 2) + 0.01 + rIdx * rowHeight;

        row.forEach((u) => {
            const kw = u * scaleUnit - keyGap;
            const kd = rowHeight - 0.0022;
            dummy.position.set(cursorX + (u * scaleUnit) / 2, BASE_H + 0.0026, zPos);
            dummy.scale.set(kw, 1, kd);
            dummy.updateMatrix();
            keyInst.setMatrixAt(kIdx++, dummy.matrix);
            cursorX += u * scaleUnit;
        });
    });
    keyInst.instanceMatrix.needsUpdate = true;
    root.add(keyInst);

    // -------------------------------------------------------------
    // 3. Large Oversized Force Touch Glass Trackpad
    // -------------------------------------------------------------
    const trackpadShape = createRoundedRectShape(0.158, 0.098, 0.006);
    const trackpadGeo = new THREE.ExtrudeGeometry(trackpadShape, { depth: 0.0008, bevelEnabled: false });
    trackpadGeo.rotateX(Math.PI / 2);
    const trackpad = new THREE.Mesh(trackpadGeo, trackpadGlassMat);
    trackpad.position.set(0, BASE_H + 0.0018, 0.068);
    root.add(trackpad);

    // -------------------------------------------------------------
    // 4. Machined Black Hinge Clutch Barrel
    // -------------------------------------------------------------
    const hingeClutch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.005, 0.005, 0.285, 16),
        darkAnodized
    );
    hingeClutch.rotation.z = Math.PI / 2;
    hingeClutch.position.set(0, BASE_H + 0.001, -D / 2 + 0.008);
    root.add(hingeClutch);

    // -------------------------------------------------------------
    // 5. Display Lid Group (Hinged at -D/2, Open Angle 112°)
    // -------------------------------------------------------------
    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, BASE_H + 0.002, -D / 2 + 0.006);
    // Rotation around X: tilting lid slightly backwards past vertical (-0.34 rad)
    lidGroup.rotation.x = -0.34;

    // Lid Aluminum Backing Shell
    const lidShape = createRoundedRectShape(W, D, CORNER_R);
    const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
        depth: LID_H,
        bevelEnabled: true,
        bevelThickness: 0.0012,
        bevelSize: 0.0012,
        bevelSegments: 2
    });
    const lidShell = new THREE.Mesh(lidGeo, spaceBlackAluminum);
    lidShell.position.set(0, D / 2, -LID_H);
    lidShell.castShadow = true;
    lidGroup.add(lidShell);

    // Subtle Metallic Apple-inspired Emblem on outer Lid Back
    // Satin metallic sheen without artificial bright white hotspot or excessive bloom
    const emblemMat = new THREE.MeshPhysicalMaterial({
        color: 0x94a3b8,
        metalness: 0.88,
        roughness: 0.35,
        clearcoat: 0.4,
        emissive: 0x1e1b4b,
        emissiveIntensity: 0.03
    });
    const emblemMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.001, 24), emblemMat);
    emblemMesh.rotation.x = Math.PI / 2;
    emblemMesh.position.set(0, D / 2, -LID_H - 0.0012);
    lidGroup.add(emblemMesh);

    // Inner Edge-to-Edge Black Display Glass Bezel
    const glassBezel = new THREE.Mesh(
        new THREE.PlaneGeometry(W - 0.006, D - 0.006),
        screenGlassBezelMat
    );
    glassBezel.position.set(0, D / 2, 0.0014);
    lidGroup.add(glassBezel);

    // Liquid Retina XDR Screen Surface (mapped with Dynamic Code2Cloud UI CanvasTexture)
    // CRITICAL: toneMapped: false keeps crisp typography & UI colors razor-sharp!
    const screenW = W - 0.014;
    const screenH = D - 0.016;
    const screenMat = new THREE.MeshBasicMaterial({
        map: screenTexture,
        toneMapped: false
    });
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(screenW, screenH), screenMat);
    screenMesh.position.set(0, D / 2 + 0.001, 0.0018);
    lidGroup.add(screenMesh);

    // MacBook Camera Notch at Top Center of Screen
    const cameraNotch = new THREE.Mesh(
        new THREE.BoxGeometry(0.044, 0.009, 0.001),
        darkAnodized
    );
    cameraNotch.position.set(0, D - 0.011, 0.0022);
    lidGroup.add(cameraNotch);

    // Green Studio Webcam Indicator Dot
    const camDot = new THREE.Mesh(
        new THREE.CircleGeometry(0.0012, 10),
        new THREE.MeshBasicMaterial({ color: 0x22c55e, toneMapped: false })
    );
    camDot.position.set(0.008, D - 0.011, 0.0028);
    lidGroup.add(camDot);

    // Anchor node inside lidGroup at exact screen center for spatial emerging UI components
    const screenAnchor = new THREE.Object3D();
    screenAnchor.position.set(0, D / 2, 0.002);
    lidGroup.add(screenAnchor);

    root.add(lidGroup);

    return {
        group: root,
        screenMesh,
        lidGroup,
        keyboardGlowMat,
        screenAnchor
    };
}
