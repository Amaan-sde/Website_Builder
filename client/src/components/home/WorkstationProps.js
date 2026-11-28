import * as THREE from 'three';
import { buildMacBookPro } from './MacBookProModel';

/**
 * WorkstationProps
 * 360-degree unobstructed AAA futuristic technology studio:
 * - Open radial studio plinth & perimeter steel/glass columns (r = 7.2m outside max orbit)
 * - Matte-walnut & anodized slate executive desk (2.25m × 0.95m at y = -0.20m)
 * - Contoured slim-profile ergonomic studio chair (sculpted so character silhouette is visible 360°)
 * - Space Black Apple MacBook Pro 16" centered directly in front of character
 * - Curved Studio Telemetry & AI Code Displays positioned cleanly without blocking establishing shots
 */
export function buildWorkstationEnvironment(group, screenTextures) {
    const FLOOR_Y = -0.92;
    const DESK_TOP_Y = -0.20;

    // -------------------------------------------------------------
    // 1. Open 360° Studio Plinth Floor
    // -------------------------------------------------------------
    const floor = new THREE.Mesh(
        new THREE.CircleGeometry(14, 64),
        new THREE.MeshPhysicalMaterial({
            color: 0x070812,
            roughness: 0.28,
            metalness: 0.55,
            clearcoat: 0.65,
            clearcoatRoughness: 0.2
        })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = FLOOR_Y;
    floor.receiveShadow = true;
    group.add(floor);

    [2.6, 4.2].forEach((radius, idx) => {
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(radius - 0.015, radius, 96),
            new THREE.MeshBasicMaterial({
                color: idx === 0 ? 0x4f46e5 : 0x1e293b,
                transparent: true,
                opacity: idx === 0 ? 0.32 : 0.45,
                side: THREE.DoubleSide
            })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = FLOOR_Y + 0.003;
        group.add(ring);
    });

    const grid = new THREE.GridHelper(20, 40, 0x1d4ed8, 0x0f1224);
    grid.position.y = FLOOR_Y + 0.001;
    grid.material.opacity = 0.20;
    grid.material.transparent = true;
    group.add(grid);

    // Subtle grounded floor Ambient Occlusion / Contact Shadow beneath desk & chair
    const aoCanvas = document.createElement('canvas');
    aoCanvas.width = 256;
    aoCanvas.height = 256;
    const aoCtx = aoCanvas.getContext('2d');
    const aoGrad = aoCtx.createRadialGradient(128, 128, 18, 128, 128, 124);
    aoGrad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
    aoGrad.addColorStop(0.6, 'rgba(0, 0, 0, 0.35)');
    aoGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    aoCtx.fillStyle = aoGrad;
    aoCtx.fillRect(0, 0, 256, 256);
    const aoTex = new THREE.CanvasTexture(aoCanvas);
    const contactShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 2.5),
        new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, FLOOR_Y + 0.004, 0.04);
    group.add(contactShadow);

    // Wide architectural perimeter columns (r = 7.2m, unobtrusive in 360°)
    const pillarGeo = new THREE.BoxGeometry(0.18, 5.5, 0.28);
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x0d1020, metalness: 0.85, roughness: 0.35 });
    const stripGeo = new THREE.BoxGeometry(0.02, 4.8, 0.02);
    const stripMat = new THREE.MeshBasicMaterial({ color: 0x4f46e5, transparent: true, opacity: 0.3 });

    for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const r = 7.2;
        const pGrp = new THREE.Group();
        pGrp.position.set(Math.cos(angle) * r, FLOOR_Y + 2.75, Math.sin(angle) * r);
        pGrp.rotation.y = -angle;
        pGrp.add(new THREE.Mesh(pillarGeo, pillarMat));
        const strip = new THREE.Mesh(stripGeo, stripMat);
        strip.position.x = -0.095;
        pGrp.add(strip);
        group.add(pGrp);
    }

    // -------------------------------------------------------------
    // 2. Executive Matte Walnut & Slate Studio Desk
    // -------------------------------------------------------------
    const deskGroup = new THREE.Group();
    deskGroup.position.set(0, DESK_TOP_Y, 0.22);

    const deskTop = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.04, 0.92),
        new THREE.MeshPhysicalMaterial({
            color: 0x16141a,
            roughness: 0.42,
            metalness: 0.25,
            clearcoat: 0.4,
            clearcoatRoughness: 0.35
        })
    );
    deskTop.position.y = -0.02;
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    deskGroup.add(deskTop);

    const subFrame = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.024, 0.82),
        new THREE.MeshStandardMaterial({ color: 0x1e2230, metalness: 0.9, roughness: 0.25 })
    );
    subFrame.position.y = -0.05;
    deskGroup.add(subFrame);

    const legH = DESK_TOP_Y - FLOOR_Y - 0.04;
    const legGeo = new THREE.BoxGeometry(0.05, legH, 0.64);
    const legMat = new THREE.MeshStandardMaterial({ color: 0x0f111c, metalness: 0.85, roughness: 0.3 });
    [-0.96, 0.96].forEach((lx) => {
        const leg = new THREE.Mesh(legGeo, legMat);
        leg.position.set(lx, -0.04 - legH / 2, 0);
        leg.castShadow = true;
        deskGroup.add(leg);
    });

    // Microfiber Desk Mat
    const deskMat = new THREE.Mesh(
        new THREE.BoxGeometry(1.16, 0.005, 0.52),
        new THREE.MeshStandardMaterial({ color: 0x0b0c12, roughness: 0.92, metalness: 0.05 })
    );
    deskMat.position.set(0, 0.0025, -0.06);
    deskMat.receiveShadow = true;
    deskGroup.add(deskMat);

    // -------------------------------------------------------------
    // 3. Space Black Apple MacBook Pro 16"
    // Positioned at (0.04, 0.005, -0.04) so entrepreneur's LEFT hand types & RIGHT hand reaches mouse at (-X)
    // -------------------------------------------------------------
    const macbook = buildMacBookPro(screenTextures.texture, 1.52);
    macbook.group.position.set(0.05, 0.005, -0.05);
    macbook.group.rotation.y = Math.PI; // screen faces -Z toward entrepreneur
    deskGroup.add(macbook.group);

    // Wireless Precision Studio Mouse under entrepreneur's RIGHT hand (character right = -X)
    const mouseGroup = new THREE.Group();
    mouseGroup.position.set(-0.28, 0.014, -0.14);
    const mouseBody = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.028, 0.045, 8, 16),
        new THREE.MeshPhysicalMaterial({ color: 0x1e2230, metalness: 0.5, roughness: 0.25, clearcoat: 0.9 })
    );
    mouseBody.rotation.x = Math.PI / 2;
    mouseBody.scale.set(1.0, 1.0, 0.52);
    mouseBody.castShadow = true;
    mouseGroup.add(mouseBody);
    deskGroup.add(mouseGroup);

    // Rotary CNC Studio Controller Dial (+X side)
    const dial = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.039, 0.02, 24),
        new THREE.MeshPhysicalMaterial({ color: 0x262b3d, metalness: 0.9, roughness: 0.2, clearcoat: 0.5 })
    );
    dial.position.set(0.38, 0.014, -0.14);
    deskGroup.add(dial);

    // Espresso Mug
    const mug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.032, 0.084, 20),
        new THREE.MeshPhysicalMaterial({ color: 0x191c26, roughness: 0.35, clearcoat: 0.7 })
    );
    mug.position.set(0.56, 0.047, 0.06);
    mug.castShadow = true;
    deskGroup.add(mug);

    // -------------------------------------------------------------
    // 4. Angled Ultrathin Studio Wing Monitors (Placed to avoid blocking 3/4 Establishing Shot!)
    // Placed symmetrically on outer back corners of desk, tilted gently toward entrepreneur
    // -------------------------------------------------------------
    const createWingMonitor = (screenTex, posX, posZ, rotY) => {
        const monGroup = new THREE.Group();
        monGroup.position.set(posX, 0.26, posZ);
        monGroup.rotation.y = rotY;

        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.015, 0.018, 0.28, 12),
            new THREE.MeshStandardMaterial({ color: 0x1c202e, metalness: 0.9, roughness: 0.25 })
        );
        pole.position.set(0, -0.12, -0.02);
        monGroup.add(pole);

        const panelW = 0.62;
        const panelH = 0.35;
        const bezel = new THREE.Mesh(
            new THREE.BoxGeometry(panelW + 0.016, panelH + 0.016, 0.015),
            new THREE.MeshPhysicalMaterial({ color: 0x141620, metalness: 0.85, roughness: 0.25 })
        );
        bezel.castShadow = true;
        monGroup.add(bezel);

        const display = new THREE.Mesh(
            new THREE.PlaneGeometry(panelW, panelH),
            new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false })
        );
        display.position.z = 0.009;
        monGroup.add(display);

        return monGroup;
    };

    // Keep right wing monitor (-X) facing towards entrepreneur & +X establishing camera,
    // and left wing monitor (+X) slightly pulled back so establishing front-right shot is crystal clear!
    const rightMonitor = createWingMonitor(screenTextures.rightTexture, -0.76, 0.16, Math.PI * 0.72);
    const leftMonitor = createWingMonitor(screenTextures.leftTexture, 0.78, 0.28, -Math.PI * 0.68);
    deskGroup.add(rightMonitor);
    deskGroup.add(leftMonitor);

    group.add(deskGroup);

    // -------------------------------------------------------------
    // 5. Sleek Ergonomic Contoured Studio Chair
    // Contoured & low-profile so character's tailored suit, shoulders & head shine 360°!
    // -------------------------------------------------------------
    const chairGroup = new THREE.Group();
    chairGroup.position.set(0, -0.45, -0.28);

    const chairLeather = new THREE.MeshPhysicalMaterial({ color: 0x12141e, roughness: 0.55, metalness: 0.15, clearcoat: 0.25 });
    const chairMetal = new THREE.MeshStandardMaterial({ color: 0x2b3042, metalness: 0.92, roughness: 0.22 });

    // Slim sculpted seat cushion
    const seatMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.055, 0.44), chairLeather);
    seatMesh.castShadow = true;
    chairGroup.add(seatMesh);

    const cylH = -0.45 - FLOOR_Y;
    const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, cylH - 0.04, 16), chairMetal);
    cylinder.position.y = -cylH / 2;
    chairGroup.add(cylinder);

    for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2;
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.022, 0.28), chairMetal);
        arm.position.set(Math.sin(angle) * 0.13, -cylH + 0.045, Math.cos(angle) * 0.13);
        arm.rotation.y = angle;
        chairGroup.add(arm);

        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 12), chairLeather);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(Math.sin(angle) * 0.26, -cylH + 0.022, Math.cos(angle) * 0.26);
        chairGroup.add(wheel);
    }

    // Slender Metallic Spine Frame + Lower Lumbar Support (Leaves upper back & shoulders visible in 360°!)
    const spineBar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.52, 0.03), chairMetal);
    spineBar.position.set(0, 0.24, -0.23);
    spineBar.rotation.x = 0.08;
    chairGroup.add(spineBar);

    const lumbarPad = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.04), chairLeather);
    lumbarPad.position.set(0, 0.24, -0.205);
    lumbarPad.rotation.x = 0.08;
    lumbarPad.castShadow = true;
    chairGroup.add(lumbarPad);

    // Compact Sleek Armrests
    [-0.25, 0.25].forEach((ax) => {
        const armrest = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.024, 0.24), chairLeather);
        armrest.position.set(ax, 0.19, -0.04);
        chairGroup.add(armrest);
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.20, 0.024), chairMetal);
        post.position.set(ax, 0.09, -0.10);
        chairGroup.add(post);
    });

    group.add(chairGroup);

    return {
        deskGroup,
        macbook,
        mouseGroup,
        leftMonitor,
        rightMonitor
    };
}
