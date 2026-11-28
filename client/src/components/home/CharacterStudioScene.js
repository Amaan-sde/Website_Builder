import * as THREE from 'three';
import { LaptopScreenTexture } from './LaptopScreenTexture';

/**
 * CharacterStudioScene
 * Creates the complete 3D Human x AI Creation Studio:
 * - Articulated human creator (head, headphones, hoodie, typing left hand, mouse-moving right hand)
 * - Workstation (desk, laptop with dynamic Code2Cloud IDE screen, desk mat, ergonomic chair)
 * - Background multi-screen setup (ultrawide monitor, code display, acoustic studio slats)
 * - Spatial 3D holographic emerging website elements
 * - Dynamic key, fill, rim, and screen-glow lighting
 */
export class CharacterStudioScene {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;

        this.screenTexture = new LaptopScreenTexture();
        this.group = new THREE.Group();
        this.scene.add(this.group);

        // Store movable parts for animation
        this.characterParts = {};
        this.holographicParts = {};
        this.lights = {};

        this.buildStudioEnvironment();
        this.buildWorkstation();
        this.buildCharacter();
        this.buildHolographicEmergingElement();
        this.setupStudioLighting();
    }

    buildStudioEnvironment() {
        // Studio Floor with reflective dark tiles
        const floorGeo = new THREE.PlaneGeometry(30, 30);
        const floorMat = new THREE.MeshPhysicalMaterial({
            color: 0x070814,
            roughness: 0.25,
            metalness: 0.6,
            clearcoat: 0.8,
            clearcoatRoughness: 0.15
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -1.6;
        this.group.add(floor);

        // Grid floor accent
        const grid = new THREE.GridHelper(30, 30, 0x312e81, 0x111328);
        grid.position.y = -1.59;
        grid.material.opacity = 0.35;
        grid.material.transparent = true;
        this.group.add(grid);

        // Back Wall: Futuristic acoustic slats with vertical rhythm
        const wallGroup = new THREE.Group();
        wallGroup.position.set(0, 1.2, -3.2);

        const slatGeo = new THREE.BoxGeometry(0.12, 5.5, 0.08);
        const slatMat = new THREE.MeshStandardMaterial({
            color: 0x0b0d1e,
            roughness: 0.7,
            metalness: 0.2
        });

        for (let i = -24; i <= 24; i++) {
            const slat = new THREE.Mesh(slatGeo, slatMat);
            slat.position.x = i * 0.24;
            wallGroup.add(slat);
        }
        this.group.add(wallGroup);

        // Background Ultrawide Curved Monitor on Wall Mount
        const monitorGeo = new THREE.CylinderGeometry(4.2, 4.2, 1.1, 40, 1, true, -Math.PI * 0.28, Math.PI * 0.56);
        const monitorMat = new THREE.MeshPhysicalMaterial({
            color: 0x080916,
            roughness: 0.3,
            metalness: 0.8,
            side: THREE.BackSide
        });
        const ultrawideMonitor = new THREE.Mesh(monitorGeo, monitorMat);
        ultrawideMonitor.position.set(0.2, 1.4, -2.1);
        ultrawideMonitor.rotation.y = Math.PI;
        this.group.add(ultrawideMonitor);

        // Monitor Screen Graphic Texture (Simulating telemetry sparklines and cluster nodes)
        const monitorCanvas = document.createElement('canvas');
        monitorCanvas.width = 1024;
        monitorCanvas.height = 320;
        const mCtx = monitorCanvas.getContext('2d');
        mCtx.fillStyle = '#060714';
        mCtx.fillRect(0, 0, 1024, 320);

        // Telemetry grid
        mCtx.strokeStyle = 'rgba(99, 102, 241, 0.25)';
        mCtx.lineWidth = 1;
        for (let x = 0; x < 1024; x += 40) {
            mCtx.beginPath(); mCtx.moveTo(x, 0); mCtx.lineTo(x, 320); mCtx.stroke();
        }
        for (let y = 0; y < 320; y += 40) {
            mCtx.beginPath(); mCtx.moveTo(0, y); mCtx.lineTo(1024, y); mCtx.stroke();
        }

        // Telemetry lines
        mCtx.strokeStyle = '#38bdf8';
        mCtx.lineWidth = 2.5;
        mCtx.beginPath();
        mCtx.moveTo(40, 180);
        for (let i = 0; i < 20; i++) {
            mCtx.lineTo(60 + i * 46, 120 + Math.sin(i * 0.9) * 55);
        }
        mCtx.stroke();

        mCtx.fillStyle = '#818cf8';
        mCtx.font = 'bold 16px "JetBrains Mono", monospace';
        mCtx.fillText('CODE2CLOUD TELEMETRY CLUSTER • 3X DOCKER NODES • 99.99% UP', 40, 45);

        const monitorTex = new THREE.CanvasTexture(monitorCanvas);
        const monitorScreenMat = new THREE.MeshBasicMaterial({
            map: monitorTex,
            side: THREE.FrontSide,
            transparent: true,
            opacity: 0.85
        });
        const monitorScreen = new THREE.Mesh(monitorGeo, monitorScreenMat);
        monitorScreen.position.set(0.2, 1.4, -2.08);
        monitorScreen.rotation.y = Math.PI;
        this.group.add(monitorScreen);

        // Subtle ambient dust/light particles
        const pGeo = new THREE.BufferGeometry();
        const pCount = 350;
        const pPos = new Float32Array(pCount * 3);
        for (let i = 0; i < pCount * 3; i += 3) {
            pPos[i] = (Math.random() - 0.5) * 12;
            pPos[i + 1] = Math.random() * 4 - 1;
            pPos[i + 2] = (Math.random() - 0.5) * 8;
        }
        pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
        const pMat = new THREE.PointsMaterial({
            size: 0.04,
            color: 0x818cf8,
            transparent: true,
            opacity: 0.5,
            blending: THREE.AdditiveBlending
        });
        this.dustParticles = new THREE.Points(pGeo, pMat);
        this.group.add(this.dustParticles);
    }

    buildWorkstation() {
        const deskGroup = new THREE.Group();
        deskGroup.position.set(0.3, -0.3, 0);

        // Executive Desk Top (Dark walnut / graphite chamfered slab)
        const deskTopGeo = new THREE.BoxGeometry(2.4, 0.08, 1.2);
        const deskTopMat = new THREE.MeshPhysicalMaterial({
            color: 0x141624,
            roughness: 0.35,
            metalness: 0.7,
            clearcoat: 0.6
        });
        const deskTop = new THREE.Mesh(deskTopGeo, deskTopMat);
        deskGroup.add(deskTop);

        // Metallic Desk Edge Accent
        const edgeGeo = new THREE.BoxGeometry(2.42, 0.02, 1.22);
        const edgeMat = new THREE.MeshStandardMaterial({
            color: 0x4f46e5,
            metalness: 0.9,
            roughness: 0.2
        });
        const deskEdge = new THREE.Mesh(edgeGeo, edgeMat);
        deskEdge.position.y = -0.04;
        deskGroup.add(deskEdge);

        // Desk Legs (Minimalist matte metal trestle legs)
        const legGeo = new THREE.BoxGeometry(0.06, 1.3, 1.0);
        const legMat = new THREE.MeshStandardMaterial({
            color: 0x090a14,
            metalness: 0.8,
            roughness: 0.4
        });
        const leftLeg = new THREE.Mesh(legGeo, legMat);
        leftLeg.position.set(-1.05, -0.65, 0);
        deskGroup.add(leftLeg);

        const rightLeg = new THREE.Mesh(legGeo, legMat);
        rightLeg.position.set(1.05, -0.65, 0);
        deskGroup.add(rightLeg);

        // Premium Leather Desk Mat
        const matGeo = new THREE.BoxGeometry(1.5, 0.008, 0.7);
        const matMat = new THREE.MeshStandardMaterial({
            color: 0x0c0e18,
            roughness: 0.85
        });
        const deskMat = new THREE.Mesh(matGeo, matMat);
        deskMat.position.set(0, 0.044, 0.05);
        deskGroup.add(deskMat);

        // Ceramic Studio Mug with subtle steam
        const mugGeo = new THREE.CylinderGeometry(0.045, 0.04, 0.1, 16);
        const mugMat = new THREE.MeshStandardMaterial({ color: 0x22263d, roughness: 0.3 });
        const mug = new THREE.Mesh(mugGeo, mugMat);
        mug.position.set(0.85, 0.09, -0.2);
        deskGroup.add(mug);

        // -------------------------------------------------------------
        // Precision Wireless Studio Mouse
        // -------------------------------------------------------------
        const mouseGeo = new THREE.BoxGeometry(0.08, 0.028, 0.13);
        const mouseMat = new THREE.MeshPhysicalMaterial({
            color: 0x1f243d,
            metalness: 0.8,
            roughness: 0.25,
            clearcoat: 0.8
        });
        this.mouseMesh = new THREE.Mesh(mouseGeo, mouseMat);
        this.mouseMesh.position.set(0.48, 0.058, 0.12);
        deskGroup.add(this.mouseMesh);

        // -------------------------------------------------------------
        // Sleek Unibody Laptop Chassis with Live Code2Cloud Screen
        // -------------------------------------------------------------
        const laptopGroup = new THREE.Group();
        laptopGroup.position.set(-0.05, 0.044, 0.02);

        // Laptop Bottom Base
        const baseGeo = new THREE.BoxGeometry(0.72, 0.016, 0.48);
        const aluminumMat = new THREE.MeshPhysicalMaterial({
            color: 0x1c2038,
            metalness: 0.92,
            roughness: 0.22,
            clearcoat: 0.5
        });
        const laptopBase = new THREE.Mesh(baseGeo, aluminumMat);
        laptopGroup.add(laptopBase);

        // Keyboard Recess & Keys
        const kbGeo = new THREE.BoxGeometry(0.62, 0.004, 0.24);
        const kbMat = new THREE.MeshStandardMaterial({ color: 0x080914, roughness: 0.6 });
        const keyboard = new THREE.Mesh(kbGeo, kbMat);
        keyboard.position.set(0, 0.009, -0.06);
        laptopGroup.add(keyboard);

        // Trackpad
        const padGeo = new THREE.BoxGeometry(0.24, 0.002, 0.14);
        const padMat = new THREE.MeshStandardMaterial({ color: 0x242a4a, roughness: 0.3, metalness: 0.7 });
        const trackpad = new THREE.Mesh(padGeo, padMat);
        trackpad.position.set(0, 0.009, 0.14);
        laptopGroup.add(trackpad);

        // Laptop Screen Lid (Angled at 108 degrees)
        const lidGroup = new THREE.Group();
        lidGroup.position.set(0, 0.008, -0.23);
        lidGroup.rotation.x = -Math.PI * 0.61; // Opened display angle

        const lidBackGeo = new THREE.BoxGeometry(0.72, 0.48, 0.012);
        const lidBack = new THREE.Mesh(lidBackGeo, aluminumMat);
        lidBack.position.set(0, 0.24, 0);
        lidGroup.add(lidBack);

        // The Actual Screen (Mapped with dynamic Code2Cloud IDE Canvas Texture)
        const screenGeo = new THREE.PlaneGeometry(0.68, 0.44);
        const screenMat = new THREE.MeshStandardMaterial({
            map: this.screenTexture.texture,
            roughness: 0.15,
            metalness: 0.1,
            emissive: 0xffffff,
            emissiveMap: this.screenTexture.texture,
            emissiveIntensity: 0.85
        });
        const screenMesh = new THREE.Mesh(screenGeo, screenMat);
        screenMesh.position.set(0, 0.24, 0.007);
        lidGroup.add(screenMesh);

        laptopGroup.add(lidGroup);
        deskGroup.add(laptopGroup);

        this.group.add(deskGroup);

        // Dynamic Laptop Screen Light casting onto character & keyboard
        this.screenLight = new THREE.PointLight(0x818cf8, 2.8, 2.5);
        this.screenLight.position.set(0.25, 0.28, 0.15);
        this.group.add(this.screenLight);

        // Ergonomic Studio Chair (Backrest & Seat behind desk)
        const chairGroup = new THREE.Group();
        chairGroup.position.set(0.28, -0.4, 0.72);

        const seatGeo = new THREE.BoxGeometry(0.65, 0.1, 0.58);
        const chairMat = new THREE.MeshStandardMaterial({ color: 0x0f1122, roughness: 0.7 });
        const seat = new THREE.Mesh(seatGeo, chairMat);
        chairGroup.add(seat);

        const backGeo = new THREE.BoxGeometry(0.58, 0.78, 0.08);
        const backrest = new THREE.Mesh(backGeo, chairMat);
        backrest.position.set(0, 0.44, 0.26);
        backrest.rotation.x = -0.1;
        chairGroup.add(backrest);

        const headrestGeo = new THREE.BoxGeometry(0.35, 0.18, 0.07);
        const headrest = new THREE.Mesh(headrestGeo, chairMat);
        headrest.position.set(0, 0.88, 0.3);
        chairGroup.add(headrest);

        this.group.add(chairGroup);
    }

    buildCharacter() {
        // High-end stylized 3D Human Creator Rig
        const charGroup = new THREE.Group();
        charGroup.position.set(0.28, -0.32, 0.68);

        // PBR Materials for Human Skin & Tech Hoodie
        const skinMat = new THREE.MeshPhysicalMaterial({
            color: 0xd4a582,
            roughness: 0.45,
            metalness: 0.05,
            clearcoat: 0.15
        });

        const hoodieMat = new THREE.MeshStandardMaterial({
            color: 0x161826,
            roughness: 0.85,
            metalness: 0.1
        });

        const headphoneMat = new THREE.MeshStandardMaterial({
            color: 0x252a48,
            roughness: 0.25,
            metalness: 0.8
        });

        // Torso / Hoodie
        const torsoGeo = new THREE.CylinderGeometry(0.28, 0.24, 0.74, 16);
        const torso = new THREE.Mesh(torsoGeo, hoodieMat);
        torso.position.set(0, 0.52, 0);
        torso.rotation.x = 0.12; // Natural slight forward lean towards desk
        charGroup.add(torso);
        this.characterParts.torso = torso;

        // Head & Neck
        const neckGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.15, 12);
        const neck = new THREE.Mesh(neckGeo, skinMat);
        neck.position.set(0, 0.94, -0.05);
        neck.rotation.x = 0.18;
        charGroup.add(neck);

        const headGroup = new THREE.Group();
        headGroup.position.set(0, 1.1, -0.08);

        // Stylized expressive head shape
        const headGeo = new THREE.SphereGeometry(0.16, 20, 20);
        headGeo.scale(0.9, 1.15, 1.0);
        const head = new THREE.Mesh(headGeo, skinMat);
        head.rotation.x = 0.22; // Looking down at laptop screen
        headGroup.add(head);

        // Sleek cyber/designer hair or hood drape
        const hairGeo = new THREE.SphereGeometry(0.17, 18, 18);
        hairGeo.scale(0.92, 1.18, 1.05);
        const hairMat = new THREE.MeshStandardMaterial({ color: 0x0c0e18, roughness: 0.9 });
        const hair = new THREE.Mesh(hairGeo, hairMat);
        hair.position.set(0, 0.04, -0.02);
        headGroup.add(hair);

        // Studio Designer Headphones (Torus headband + ear cushions)
        const bandGeo = new THREE.TorusGeometry(0.18, 0.018, 12, 32, Math.PI);
        const band = new THREE.Mesh(bandGeo, headphoneMat);
        band.position.set(0, 0.06, 0);
        band.rotation.z = Math.PI;
        headGroup.add(band);

        const earcupGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16);
        const leftEarcup = new THREE.Mesh(earcupGeo, headphoneMat);
        leftEarcup.position.set(-0.16, 0.02, 0);
        leftEarcup.rotation.z = Math.PI / 2;
        headGroup.add(leftEarcup);

        const rightEarcup = new THREE.Mesh(earcupGeo, headphoneMat);
        rightEarcup.position.set(0.16, 0.02, 0);
        rightEarcup.rotation.z = Math.PI / 2;
        headGroup.add(rightEarcup);

        // Glowing Earbud LEDs
        const earGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
        const leftGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.042, 12), earGlowMat);
        leftGlow.position.set(-0.165, 0.02, 0);
        leftGlow.rotation.z = Math.PI / 2;
        headGroup.add(leftGlow);

        const rightGlow = leftGlow.clone();
        rightGlow.position.x = 0.165;
        headGroup.add(rightGlow);

        charGroup.add(headGroup);
        this.characterParts.head = headGroup;

        // -------------------------------------------------------------
        // Left Arm: Typing naturally on laptop keyboard
        // -------------------------------------------------------------
        const armMat = hoodieMat;

        // Left Shoulder & Upper Arm
        const leftUpperArmGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.36, 12);
        const leftUpperArm = new THREE.Mesh(leftUpperArmGeo, armMat);
        leftUpperArm.position.set(-0.32, 0.65, -0.08);
        leftUpperArm.rotation.set(0.48, 0.1, -0.32);
        charGroup.add(leftUpperArm);

        // Left Forearm reaching to laptop keys
        const leftForearmGeo = new THREE.CylinderGeometry(0.065, 0.055, 0.38, 12);
        const leftForearm = new THREE.Mesh(leftForearmGeo, armMat);
        leftForearm.position.set(-0.25, 0.42, -0.32);
        leftForearm.rotation.set(1.15, -0.22, 0.28);
        charGroup.add(leftForearm);
        this.characterParts.leftForearm = leftForearm;

        // Left Hand resting over keyboard with typing fingers
        const handGeo = new THREE.BoxGeometry(0.08, 0.035, 0.1);
        const leftHand = new THREE.Mesh(handGeo, skinMat);
        leftHand.position.set(-0.16, 0.37, -0.52);
        leftHand.rotation.set(0.1, -0.2, 0.05);
        charGroup.add(leftHand);
        this.characterParts.leftHand = leftHand;

        // -------------------------------------------------------------
        // Right Arm: Navigating naturally on the precision mouse
        // -------------------------------------------------------------
        const rightUpperArmGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.36, 12);
        const rightUpperArm = new THREE.Mesh(rightUpperArmGeo, armMat);
        rightUpperArm.position.set(0.32, 0.65, -0.06);
        rightUpperArm.rotation.set(0.38, -0.15, 0.35);
        charGroup.add(rightUpperArm);

        // Right Forearm reaching to mouse
        const rightForearmGeo = new THREE.CylinderGeometry(0.065, 0.055, 0.38, 12);
        const rightForearm = new THREE.Mesh(rightForearmGeo, armMat);
        rightForearm.position.set(0.35, 0.44, -0.26);
        rightForearm.rotation.set(1.05, 0.32, -0.25);
        charGroup.add(rightForearm);
        this.characterParts.rightForearm = rightForearm;

        // Right Hand holding the mouse
        const rightHand = new THREE.Mesh(handGeo, skinMat);
        rightHand.position.set(0.38, 0.38, -0.44);
        rightHand.rotation.set(0.05, 0.15, -0.08);
        charGroup.add(rightHand);
        this.characterParts.rightHand = rightHand;

        this.group.add(charGroup);
    }

    buildHolographicEmergingElement() {
        // -------------------------------------------------------------
        // The Memorable Climax: The Website Component Physically Emerging
        // From the 2D Laptop Screen into Spatial 3D Reality
        // -------------------------------------------------------------
        const holoGroup = new THREE.Group();
        holoGroup.position.set(0.24, 0.38, 0.06);

        // Floating 3D Button in Spatial Space
        const btnGeo = new THREE.BoxGeometry(0.48, 0.12, 0.04);
        const btnMat = new THREE.MeshPhysicalMaterial({
            color: 0x8b5cf6, // Changes from orange to violet
            metalness: 0.3,
            roughness: 0.15,
            clearcoat: 1.0,
            emissive: 0x8b5cf6,
            emissiveIntensity: 0.55,
            transparent: true,
            opacity: 0.95
        });
        const holoButton = new THREE.Mesh(btnGeo, btnMat);
        holoGroup.add(holoButton);
        this.holographicParts.button = holoButton;

        // Glowing Holographic Beam connecting laptop screen to the floating button
        const beamGeo = new THREE.CylinderGeometry(0.18, 0.04, 0.45, 16, 1, true);
        const beamMat = new THREE.MeshBasicMaterial({
            color: 0xc084fc,
            transparent: true,
            opacity: 0.35,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending
        });
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.y = -0.22;
        holoGroup.add(beam);
        this.holographicParts.beam = beam;

        // Floating 3D Inspector Bounding Box with wireframe
        const wireGeo = new THREE.EdgesGeometry(btnGeo);
        const wireMat = new THREE.LineBasicMaterial({
            color: 0xec4899,
            transparent: true,
            opacity: 0.9
        });
        const wireframe = new THREE.LineSegments(wireGeo, wireMat);
        holoButton.add(wireframe);

        // Floating Tag Pill `<button.cta-spatial>`
        const tagGeo = new THREE.BoxGeometry(0.28, 0.045, 0.02);
        const tagMat = new THREE.MeshBasicMaterial({ color: 0xec4899 });
        const tag = new THREE.Mesh(tagGeo, tagMat);
        tag.position.set(0, 0.09, 0);
        holoButton.add(tag);

        // Floating 3D Properties Palette hovering nearby
        const paletteGeo = new THREE.PlaneGeometry(0.42, 0.52);
        const palCanvas = document.createElement('canvas');
        palCanvas.width = 256;
        palCanvas.height = 320;
        const pCtx = palCanvas.getContext('2d');
        pCtx.fillStyle = '#0f1228';
        pCtx.fillRect(0, 0, 256, 320);
        pCtx.strokeStyle = '#a855f7';
        pCtx.lineWidth = 3;
        pCtx.strokeRect(0, 0, 256, 320);

        pCtx.fillStyle = '#ffffff';
        pCtx.font = 'bold 16px "JetBrains Mono", monospace';
        pCtx.fillText('SPATIAL INSPECTOR', 20, 34);

        pCtx.fillStyle = '#cbd5e1';
        pCtx.font = '12px sans-serif';
        pCtx.fillText('Color: #8b5cf6 (Electric Violet)', 20, 68);
        pCtx.fillText('Radius: 16px', 20, 94);
        pCtx.fillText('Padding: 16px 36px', 20, 120);
        pCtx.fillText('State: Bidirectional Sync', 20, 146);

        pCtx.fillStyle = '#10b981';
        pCtx.font = 'bold 14px monospace';
        pCtx.fillText('DEPLOYMENT: READY', 20, 280);

        const palTex = new THREE.CanvasTexture(palCanvas);
        const palMat = new THREE.MeshBasicMaterial({
            map: palTex,
            transparent: true,
            opacity: 0.9,
            side: THREE.DoubleSide
        });
        const floatingPalette = new THREE.Mesh(paletteGeo, palMat);
        floatingPalette.position.set(0.48, 0.15, -0.08);
        floatingPalette.rotation.y = -0.35;
        holoGroup.add(floatingPalette);
        this.holographicParts.palette = floatingPalette;

        this.group.add(holoGroup);
        this.holographicGroup = holoGroup;
    }

    setupStudioLighting() {
        // Warm key light on character & desk
        const keyLight = new THREE.DirectionalLight(0xffedd5, 2.2);
        keyLight.position.set(2.5, 4.0, 3.5);
        this.scene.add(keyLight);

        // Cyber cyan rim light sculpting the character's back & hair
        const rimLight = new THREE.DirectionalLight(0x38bdf8, 3.8);
        rimLight.position.set(-3.5, 2.8, -2.5);
        this.scene.add(rimLight);

        // Deep violet fill light for cinematic ambient shadows
        const fillLight = new THREE.PointLight(0x6366f1, 2.4, 15);
        fillLight.position.set(0, 1.5, 2.5);
        this.scene.add(fillLight);

        // Overhead soft studio ambient
        const ambient = new THREE.AmbientLight(0x0f1124, 2.0);
        this.scene.add(ambient);
    }

    update(time, stageIndex = 0) {
        // Update the dynamic 1024x640 Code2Cloud IDE screen texture
        this.screenTexture.update(time);

        // -------------------------------------------------------------
        // Organic Character Animation System
        // -------------------------------------------------------------
        if (this.characterParts.head) {
            // Subtle breathing & music nodding
            const breath = Math.sin(time * 2.2) * 0.015;
            const nod = Math.sin(time * 3.4) * 0.02;
            this.characterParts.head.position.y = 1.1 + breath;
            this.characterParts.head.rotation.x = 0.22 + nod * 0.4;
            this.characterParts.head.rotation.y = Math.sin(time * 1.2) * 0.05;
        }

        if (this.characterParts.torso) {
            this.characterParts.torso.position.y = 0.52 + Math.sin(time * 2.2) * 0.008;
        }

        // Left Hand Typing Animation Cadence on Keyboard
        if (this.characterParts.leftHand && this.characterParts.leftForearm) {
            const typingRhythm = Math.sin(time * 16) * 0.006 + Math.cos(time * 12) * 0.004;
            this.characterParts.leftHand.position.y = 0.37 + typingRhythm;
            this.characterParts.leftHand.position.x = -0.16 + Math.sin(time * 4) * 0.015;
            this.characterParts.leftForearm.rotation.x = 1.15 + typingRhythm * 0.5;
        }

        // Right Hand Mouse Motion on Desk Mat
        if (this.characterParts.rightHand && this.mouseMesh) {
            const mouseX = Math.cos(time * 2.5) * 0.025;
            const mouseZ = Math.sin(time * 3.0) * 0.02;
            this.mouseMesh.position.x = 0.48 + mouseX;
            this.mouseMesh.position.z = 0.12 + mouseZ;
            this.characterParts.rightHand.position.x = 0.38 + mouseX;
            this.characterParts.rightHand.position.z = -0.44 + mouseZ;
        }

        // Dynamic Laptop Screen Light Pulsing
        if (this.screenLight) {
            const isEditing = this.screenTexture.phase >= 2;
            this.screenLight.color.setHex(isEditing ? 0xc084fc : 0x818cf8);
            this.screenLight.intensity = 2.4 + Math.sin(time * 5) * 0.4;
        }

        // -------------------------------------------------------------
        // Holographic Spatial Emerging Element Animation
        // -------------------------------------------------------------
        if (this.holographicGroup) {
            // Lifts into space when in visual editor & deployment phases
            const isHoloActive = (stageIndex === 2 || stageIndex === 3 || this.screenTexture.phase >= 2);
            const targetY = isHoloActive ? 0.48 + Math.sin(time * 2.5) * 0.03 : -0.2;
            const targetScale = isHoloActive ? 1.0 : 0.001;

            this.holographicGroup.position.y += (targetY - this.holographicGroup.position.y) * 0.08;
            this.holographicGroup.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.08);

            if (this.holographicParts.button) {
                this.holographicParts.button.rotation.y = Math.sin(time * 1.5) * 0.08;
            }
            if (this.holographicParts.beam) {
                this.holographicParts.beam.rotation.y += 0.02;
            }
        }

        // Dust particle slow drift
        if (this.dustParticles) {
            this.dustParticles.rotation.y = time * 0.02;
        }
    }
}
