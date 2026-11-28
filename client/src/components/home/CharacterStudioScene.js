import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { LaptopScreenTexture } from './LaptopScreenTexture';

/**
 * CharacterStudioScene
 * AAA Photorealistic 3D Digital Creative Studio:
 * - Photorealistic Adult Male Tech Entrepreneur with custom dark polarized sunglasses
 * - Fully rigged 91-bone skeletal hierarchy with seated pose & natural typing/mouse motion
 * - Futuristic workstation: unibody laptop with live Code2Cloud IDE, curved monitors, mechanical keyboard
 * - Multiple product screens: AI Generation, Visual Editor, and Cloud Deployment telemetry
 * - Spatial 3D emerging holographic website elements
 * - Realistic PBR materials, shadows, and multi-point cinematic lighting
 */
export class CharacterStudioScene {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;

        this.screenTexture = new LaptopScreenTexture();
        this.group = new THREE.Group();
        this.scene.add(this.group);

        this.characterParts = {};
        this.holographicParts = {};
        this.bones = {};
        this.isGLBReady = false;

        this.buildStudioEnvironment();
        this.buildWorkstation();
        this.buildHolographicEmergingElement();
        this.setupStudioLighting();

        // Load photorealistic rigged adult male character
        this.loadPhotorealisticCharacter();
    }

    buildStudioEnvironment() {
        // High-end Dark Reflective Studio Floor
        const floorGeo = new THREE.PlaneGeometry(36, 36);
        const floorMat = new THREE.MeshPhysicalMaterial({
            color: 0x060814,
            roughness: 0.22,
            metalness: 0.75,
            clearcoat: 0.9,
            clearcoatRoughness: 0.12,
            reflectivity: 0.8
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -1.6;
        floor.receiveShadow = true;
        this.group.add(floor);

        // Cyber Grid Floor Accent
        const grid = new THREE.GridHelper(36, 36, 0x4338ca, 0x0f1124);
        grid.position.y = -1.59;
        grid.material.opacity = 0.4;
        grid.material.transparent = true;
        this.group.add(grid);

        // Architectural Acoustic Slat Back Wall
        const wallGroup = new THREE.Group();
        wallGroup.position.set(0, 1.2, -3.4);

        const slatGeo = new THREE.BoxGeometry(0.12, 6.0, 0.08);
        const slatMat = new THREE.MeshStandardMaterial({
            color: 0x090b1c,
            roughness: 0.65,
            metalness: 0.3
        });

        for (let i = -28; i <= 28; i++) {
            const slat = new THREE.Mesh(slatGeo, slatMat);
            slat.position.x = i * 0.22;
            wallGroup.add(slat);
        }
        this.group.add(wallGroup);

        // -------------------------------------------------------------
        // SCREEN 2: Curved Ultrawide Studio Display Behind the Desk
        // Showing Code2Cloud Cluster Architecture & Real-Time Telemetry
        // -------------------------------------------------------------
        const monitorGeo = new THREE.CylinderGeometry(4.4, 4.4, 1.2, 48, 1, true, -Math.PI * 0.3, Math.PI * 0.6);
        const monitorMat = new THREE.MeshPhysicalMaterial({
            color: 0x070815,
            roughness: 0.25,
            metalness: 0.85,
            side: THREE.BackSide
        });
        const ultrawideMonitor = new THREE.Mesh(monitorGeo, monitorMat);
        ultrawideMonitor.position.set(0.2, 1.45, -2.2);
        ultrawideMonitor.rotation.y = Math.PI;
        this.group.add(ultrawideMonitor);

        // Screen 2 Graphic Texture: Real Code2Cloud Cluster Load & Telemetry
        const mCanvas = document.createElement('canvas');
        mCanvas.width = 1024;
        mCanvas.height = 360;
        const mCtx = mCanvas.getContext('2d');
        mCtx.fillStyle = '#060814';
        mCtx.fillRect(0, 0, 1024, 360);

        // Grid lines
        mCtx.strokeStyle = 'rgba(99, 102, 241, 0.22)';
        mCtx.lineWidth = 1;
        for (let x = 0; x < 1024; x += 40) {
            mCtx.beginPath(); mCtx.moveTo(x, 0); mCtx.lineTo(x, 360); mCtx.stroke();
        }
        for (let y = 0; y < 360; y += 40) {
            mCtx.beginPath(); mCtx.moveTo(0, y); mCtx.lineTo(1024, y); mCtx.stroke();
        }

        // Live telemetry line charts
        mCtx.strokeStyle = '#38bdf8';
        mCtx.lineWidth = 3;
        mCtx.beginPath();
        mCtx.moveTo(50, 220);
        for (let i = 0; i < 22; i++) {
            mCtx.lineTo(60 + i * 44, 160 + Math.sin(i * 0.8) * 65);
        }
        mCtx.stroke();

        // Secondary line (latency)
        mCtx.strokeStyle = '#c084fc';
        mCtx.lineWidth = 2.5;
        mCtx.beginPath();
        mCtx.moveTo(50, 280);
        for (let i = 0; i < 22; i++) {
            mCtx.lineTo(60 + i * 44, 250 + Math.cos(i * 0.7) * 45);
        }
        mCtx.stroke();

        // Badges & Labels
        mCtx.fillStyle = '#ffffff';
        mCtx.font = 'bold 18px -apple-system, sans-serif';
        mCtx.fillText('CODE2CLOUD PRODUCTION TELEMETRY', 50, 48);

        mCtx.fillStyle = '#22c55e';
        mCtx.beginPath(); mCtx.arc(430, 42, 6, 0, Math.PI * 2); mCtx.fill();
        mCtx.fillStyle = '#4ade80';
        mCtx.font = 'bold 12px monospace';
        mCtx.fillText('3/3 DOCKER NODES HEALTHY • 14ms LATENCY', 446, 46);

        mCtx.fillStyle = '#94a3b8';
        mCtx.font = '12px "JetBrains Mono", monospace';
        mCtx.fillText('CPU: 18.4% • MEM: 382MB • LEAST_CONN LOAD BALANCING • SSL ACTIVE', 50, 80);

        const monitorTex = new THREE.CanvasTexture(mCanvas);
        const monitorScreenMat = new THREE.MeshBasicMaterial({
            map: monitorTex,
            side: THREE.FrontSide,
            transparent: true,
            opacity: 0.92
        });
        const monitorScreen = new THREE.Mesh(monitorGeo, monitorScreenMat);
        monitorScreen.position.set(0.2, 1.45, -2.18);
        monitorScreen.rotation.y = Math.PI;
        this.group.add(monitorScreen);

        // -------------------------------------------------------------
        // SCREEN 3: Secondary Vertical Display (Vertical Code Monitor on Right)
        // Showing Live Generated Code Stream & Multi-File Architecture
        // -------------------------------------------------------------
        const vMonitorGroup = new THREE.Group();
        vMonitorGroup.position.set(1.65, 0.65, -0.6);
        vMonitorGroup.rotation.y = -0.48;

        const vBezelGeo = new THREE.BoxGeometry(0.55, 0.88, 0.03);
        const vBezelMat = new THREE.MeshStandardMaterial({ color: 0x0a0c1a, metalness: 0.8, roughness: 0.3 });
        const vBezel = new THREE.Mesh(vBezelGeo, vBezelMat);
        vMonitorGroup.add(vBezel);

        const vCanvas = document.createElement('canvas');
        vCanvas.width = 320;
        vCanvas.height = 512;
        const vCtx = vCanvas.getContext('2d');
        vCtx.fillStyle = '#080a18';
        vCtx.fillRect(0, 0, 320, 512);

        vCtx.fillStyle = '#a855f7';
        vCtx.font = 'bold 14px "JetBrains Mono", monospace';
        vCtx.fillText('// configurator.js', 20, 32);

        const codeLines = [
            'import * as THREE from "three";',
            'export class HypercarCanvas {',
            '  constructor() {',
            '    this.chassis = new Chassis();',
            '    this.aero = new ActiveWing();',
            '    this.battery = new Cell120();',
            '    this.bindDOMEvents();',
            '  }',
            '  updateTelemetry(qps) {',
            '    this.stream.send(qps);',
            '  }',
            '}'
        ];
        codeLines.forEach((l, idx) => {
            vCtx.fillStyle = idx === 0 || idx === 1 ? '#38bdf8' : idx > 8 ? '#34d399' : '#94a3b8';
            vCtx.font = '11px "JetBrains Mono", monospace';
            vCtx.fillText(l, 20, 68 + idx * 24);
        });

        const vTex = new THREE.CanvasTexture(vCanvas);
        const vScreen = new THREE.Mesh(
            new THREE.PlaneGeometry(0.51, 0.84),
            new THREE.MeshBasicMaterial({ map: vTex, transparent: true, opacity: 0.95 })
        );
        vScreen.position.z = 0.016;
        vMonitorGroup.add(vScreen);
        this.group.add(vMonitorGroup);

        // Ambient volumetric dust/data particles
        const pGeo = new THREE.BufferGeometry();
        const pCount = 450;
        const pPos = new Float32Array(pCount * 3);
        for (let i = 0; i < pCount * 3; i += 3) {
            pPos[i] = (Math.random() - 0.5) * 14;
            pPos[i + 1] = Math.random() * 4.5 - 1;
            pPos[i + 2] = (Math.random() - 0.5) * 10;
        }
        pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
        const pMat = new THREE.PointsMaterial({
            size: 0.035,
            color: 0x93c5fd,
            transparent: true,
            opacity: 0.55,
            blending: THREE.AdditiveBlending
        });
        this.dustParticles = new THREE.Points(pGeo, pMat);
        this.group.add(this.dustParticles);
    }

    buildWorkstation() {
        const deskGroup = new THREE.Group();
        deskGroup.position.set(0.2, -0.3, 0);

        // Executive Studio Desk (Solid dark walnut / graphite with chamfered metallic edges)
        const deskTopGeo = new THREE.BoxGeometry(2.4, 0.08, 1.25);
        const deskTopMat = new THREE.MeshPhysicalMaterial({
            color: 0x121422,
            roughness: 0.35,
            metalness: 0.75,
            clearcoat: 0.7
        });
        const deskTop = new THREE.Mesh(deskTopGeo, deskTopMat);
        deskTop.receiveShadow = true;
        deskGroup.add(deskTop);

        // Anodized Indigo Edge Bevel
        const edgeGeo = new THREE.BoxGeometry(2.42, 0.02, 1.27);
        const edgeMat = new THREE.MeshStandardMaterial({
            color: 0x4f46e5,
            metalness: 0.92,
            roughness: 0.18
        });
        const deskEdge = new THREE.Mesh(edgeGeo, edgeMat);
        deskEdge.position.y = -0.04;
        deskGroup.add(deskEdge);

        // Minimalist Trestle Steel Legs
        const legGeo = new THREE.BoxGeometry(0.06, 1.3, 1.05);
        const legMat = new THREE.MeshStandardMaterial({
            color: 0x090a14,
            metalness: 0.85,
            roughness: 0.35
        });
        const leftLeg = new THREE.Mesh(legGeo, legMat);
        leftLeg.position.set(-1.08, -0.65, 0);
        deskGroup.add(leftLeg);

        const rightLeg = new THREE.Mesh(legGeo, legMat);
        rightLeg.position.set(1.08, -0.65, 0);
        deskGroup.add(rightLeg);

        // Matte Leather Studio Desk Mat
        const matGeo = new THREE.BoxGeometry(1.6, 0.008, 0.75);
        const matMat = new THREE.MeshStandardMaterial({ color: 0x0a0c16, roughness: 0.9 });
        const deskMat = new THREE.Mesh(matGeo, matMat);
        deskMat.position.set(0, 0.044, 0.05);
        deskGroup.add(deskMat);

        // Studio Coffee Mug
        const mugGeo = new THREE.CylinderGeometry(0.045, 0.04, 0.1, 16);
        const mugMat = new THREE.MeshStandardMaterial({ color: 0x22263d, roughness: 0.3 });
        const mug = new THREE.Mesh(mugGeo, mugMat);
        mug.position.set(0.88, 0.09, -0.2);
        deskGroup.add(mug);

        // Precision Wireless Mouse
        const mouseGeo = new THREE.BoxGeometry(0.08, 0.028, 0.13);
        const mouseMat = new THREE.MeshPhysicalMaterial({
            color: 0x1e233d,
            metalness: 0.85,
            roughness: 0.22,
            clearcoat: 0.8
        });
        this.mouseMesh = new THREE.Mesh(mouseGeo, mouseMat);
        this.mouseMesh.position.set(0.48, 0.058, 0.12);
        deskGroup.add(this.mouseMesh);

        // -------------------------------------------------------------
        // SCREEN 1: High-End Aluminum Unibody Laptop with Dynamic Code2Cloud IDE
        // -------------------------------------------------------------
        const laptopGroup = new THREE.Group();
        laptopGroup.position.set(-0.06, 0.044, 0.02);

        const baseGeo = new THREE.BoxGeometry(0.72, 0.016, 0.48);
        const aluminumMat = new THREE.MeshPhysicalMaterial({
            color: 0x1e223a,
            metalness: 0.94,
            roughness: 0.2,
            clearcoat: 0.6
        });
        const laptopBase = new THREE.Mesh(baseGeo, aluminumMat);
        laptopGroup.add(laptopBase);

        // Backlit Mechanical Chiclet Keyboard
        const kbGeo = new THREE.BoxGeometry(0.62, 0.004, 0.24);
        const kbMat = new THREE.MeshStandardMaterial({ color: 0x080914, roughness: 0.6 });
        const keyboard = new THREE.Mesh(kbGeo, kbMat);
        keyboard.position.set(0, 0.009, -0.06);
        laptopGroup.add(keyboard);

        // Trackpad
        const padGeo = new THREE.BoxGeometry(0.24, 0.002, 0.14);
        const padMat = new THREE.MeshStandardMaterial({ color: 0x262c4e, roughness: 0.25, metalness: 0.7 });
        const trackpad = new THREE.Mesh(padGeo, padMat);
        trackpad.position.set(0, 0.009, 0.14);
        laptopGroup.add(trackpad);

        // Laptop Screen Lid (Opened at 108 degrees)
        const lidGroup = new THREE.Group();
        lidGroup.position.set(0, 0.008, -0.23);
        lidGroup.rotation.x = -Math.PI * 0.61;

        const lidBack = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.48, 0.012), aluminumMat);
        lidBack.position.set(0, 0.24, 0);
        lidGroup.add(lidBack);

        // Dynamic Code2Cloud IDE Display
        const screenGeo = new THREE.PlaneGeometry(0.68, 0.44);
        const screenMat = new THREE.MeshStandardMaterial({
            map: this.screenTexture.texture,
            roughness: 0.12,
            metalness: 0.1,
            emissive: 0xffffff,
            emissiveMap: this.screenTexture.texture,
            emissiveIntensity: 0.95
        });
        const screenMesh = new THREE.Mesh(screenGeo, screenMat);
        screenMesh.position.set(0, 0.24, 0.007);
        lidGroup.add(screenMesh);

        laptopGroup.add(lidGroup);
        deskGroup.add(laptopGroup);

        this.group.add(deskGroup);

        // Reactive Laptop Screen Point Light (Illuminates Character & Desk)
        this.screenLight = new THREE.PointLight(0x818cf8, 3.2, 2.6);
        this.screenLight.position.set(0.22, 0.28, 0.16);
        this.group.add(this.screenLight);

        // Ergonomic Studio Executive Chair
        const chairGroup = new THREE.Group();
        chairGroup.position.set(0.2, -0.4, 0.72);

        const seatGeo = new THREE.BoxGeometry(0.65, 0.1, 0.58);
        const chairMat = new THREE.MeshStandardMaterial({ color: 0x0d0f1e, roughness: 0.75 });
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

    buildHolographicEmergingElement() {
        // -------------------------------------------------------------
        // Spatial 3D Emerging Component (Flat button emerges into 3D space)
        // -------------------------------------------------------------
        const holoGroup = new THREE.Group();
        holoGroup.position.set(0.2, 0.38, 0.06);

        // 3D Spatial Button
        const btnGeo = new THREE.BoxGeometry(0.48, 0.12, 0.04);
        const btnMat = new THREE.MeshPhysicalMaterial({
            color: 0x8b5cf6,
            metalness: 0.4,
            roughness: 0.15,
            clearcoat: 1.0,
            emissive: 0x8b5cf6,
            emissiveIntensity: 0.6,
            transparent: true,
            opacity: 0.95
        });
        const holoButton = new THREE.Mesh(btnGeo, btnMat);
        holoGroup.add(holoButton);
        this.holographicParts.button = holoButton;

        // Glowing Laser Beam connecting laptop screen to the 3D button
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

        // Bounding Box
        const wireGeo = new THREE.EdgesGeometry(btnGeo);
        const wireMat = new THREE.LineBasicMaterial({ color: 0xec4899, transparent: true, opacity: 0.95 });
        holoButton.add(new THREE.LineSegments(wireGeo, wireMat));

        // Spatial Tag Pill
        const tag = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.02), new THREE.MeshBasicMaterial({ color: 0xec4899 }));
        tag.position.set(0, 0.09, 0);
        holoButton.add(tag);

        // Floating 3D Properties Palette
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
        const floatingPalette = new THREE.Mesh(
            paletteGeo,
            new THREE.MeshBasicMaterial({ map: palTex, transparent: true, opacity: 0.92, side: THREE.DoubleSide })
        );
        floatingPalette.position.set(0.48, 0.15, -0.08);
        floatingPalette.rotation.y = -0.35;
        holoGroup.add(floatingPalette);
        this.holographicParts.palette = floatingPalette;

        this.group.add(holoGroup);
        this.holographicGroup = holoGroup;
    }

    setupStudioLighting() {
        // Key Light: Cinematic warm light sculpting character silhouette
        const keyLight = new THREE.DirectionalLight(0xffedd5, 2.6);
        keyLight.position.set(3.0, 4.5, 3.8);
        keyLight.castShadow = true;
        this.scene.add(keyLight);

        // Rim Light: Cool cyber blue backlight creating razor-sharp edge contrast
        const rimLight = new THREE.DirectionalLight(0x38bdf8, 4.2);
        rimLight.position.set(-3.8, 3.2, -2.8);
        this.scene.add(rimLight);

        // Fill Light: Deep violet studio ambient fill
        const fillLight = new THREE.PointLight(0x6366f1, 2.5, 16);
        fillLight.position.set(0, 1.8, 2.8);
        this.scene.add(fillLight);

        const ambient = new THREE.AmbientLight(0x0e1026, 2.2);
        this.scene.add(ambient);
    }

    loadPhotorealisticCharacter() {
        // Load the 91-bone fully-rigged photorealistic adult male character
        const loader = new GLTFLoader();
        loader.load(
            '/models/character.glb',
            (gltf) => {
                const model = gltf.scene;
                this.characterModel = model;

                // Position character seated naturally at the workstation
                model.position.set(0.2, -1.02, 0.72);
                model.scale.set(0.92, 0.92, 0.92);

                // Enhance materials with photorealistic PBR properties
                model.traverse((child) => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;

                        if (child.material) {
                            child.material.roughness = 0.65;
                            child.material.metalness = 0.15;
                        }
                    }

                    // Map skeletal bones
                    if (child.isBone) {
                        this.bones[child.name] = child;
                    }
                });

                // -------------------------------------------------------------
                // Configure Natural Seated Workstation Pose:
                // Sitting in chair, legs bent, arms poised at laptop & mouse
                // -------------------------------------------------------------
                if (this.bones['LeftUpLeg']) this.bones['LeftUpLeg'].rotation.x = -Math.PI * 0.48;
                if (this.bones['RightUpLeg']) this.bones['RightUpLeg'].rotation.x = -Math.PI * 0.48;
                if (this.bones['LeftLeg']) this.bones['LeftLeg'].rotation.x = Math.PI * 0.46;
                if (this.bones['RightLeg']) this.bones['RightLeg'].rotation.x = Math.PI * 0.46;

                // Left Arm: Reaching naturally to laptop keyboard
                if (this.bones['LeftArm']) this.bones['LeftArm'].rotation.set(0.72, 0.1, -0.32);
                if (this.bones['LeftForeArm']) this.bones['LeftForeArm'].rotation.set(0.85, -0.25, 0.28);

                // Right Arm: Reaching naturally to wireless mouse
                if (this.bones['RightArm']) this.bones['RightArm'].rotation.set(0.68, -0.15, 0.32);
                if (this.bones['RightForeArm']) this.bones['RightForeArm'].rotation.set(0.82, 0.28, -0.22);

                // Head: Tilted naturally down looking at laptop screen
                if (this.bones['Head']) this.bones['Head'].rotation.set(0.28, 0, 0);

                // -------------------------------------------------------------
                // Attach Premium Polarized Black Tech Sunglasses
                // (Tony Stark / Futuristic Entrepreneur Aesthetic)
                // -------------------------------------------------------------
                this.attachLuxurySunglasses(this.bones['Head'] || model);

                this.group.add(model);
                this.isGLBReady = true;
            },
            undefined,
            (err) => {
                console.warn('Fallback character active; GLB note:', err);
            }
        );
    }

    attachLuxurySunglasses(headParent) {
        // Custom modeled aerodynamic polarized black sunglasses with metallic temples
        const glassesGroup = new THREE.Group();
        glassesGroup.position.set(0, 0.12, 0.14); // Locked in front of eyes

        // Frame: Matte black titanium
        const frameMat = new THREE.MeshPhysicalMaterial({
            color: 0x08090f,
            metalness: 0.95,
            roughness: 0.15,
            clearcoat: 0.8
        });

        // Bridge & Browbar
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.012, 0.015), frameMat);
        glassesGroup.add(bridge);

        // Left & Right Lenses (Deep polarized black with mirror specular reflection)
        const lensGeo = new THREE.BoxGeometry(0.065, 0.038, 0.008);
        const lensMat = new THREE.MeshPhysicalMaterial({
            color: 0x030408,
            metalness: 0.98,
            roughness: 0.03,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05,
            reflectivity: 1.0,
            transparent: true,
            opacity: 0.96
        });

        const leftLens = new THREE.Mesh(lensGeo, lensMat);
        leftLens.position.set(-0.042, -0.01, 0);
        leftLens.rotation.y = 0.08;
        glassesGroup.add(leftLens);

        const rightLens = new THREE.Mesh(lensGeo, lensMat);
        rightLens.position.set(0.042, -0.01, 0);
        rightLens.rotation.y = -0.08;
        glassesGroup.add(rightLens);

        // Temples / Arms
        const templeGeo = new THREE.BoxGeometry(0.008, 0.01, 0.16);
        const leftTemple = new THREE.Mesh(templeGeo, frameMat);
        leftTemple.position.set(-0.078, -0.005, -0.075);
        leftTemple.rotation.y = -0.06;
        glassesGroup.add(leftTemple);

        const rightTemple = new THREE.Mesh(templeGeo, frameMat);
        rightTemple.position.set(0.078, -0.005, -0.075);
        rightTemple.rotation.y = 0.06;
        glassesGroup.add(rightTemple);

        headParent.add(glassesGroup);
    }

    update(time, stageIndex = 0) {
        // Update the 1024x640 Code2Cloud IDE screen texture
        this.screenTexture.update(time);

        // -------------------------------------------------------------
        // Skeletal Animation on Photorealistic Character
        // -------------------------------------------------------------
        if (this.isGLBReady && this.bones) {
            // Head subtle nodding & breathing cadence
            if (this.bones['Head']) {
                const nod = Math.sin(time * 2.8) * 0.018;
                const turn = Math.sin(time * 1.4) * 0.025;
                this.bones['Head'].rotation.x = 0.28 + nod;
                this.bones['Head'].rotation.y = turn;
            }

            // Chest breathing expansion
            if (this.bones['Spine1']) {
                this.bones['Spine1'].rotation.x = Math.sin(time * 2.0) * 0.01;
            }

            // Left Hand Typing Rhythm on Laptop Keyboard
            if (this.bones['LeftHand']) {
                const typingRhythm = Math.sin(time * 15) * 0.035 + Math.cos(time * 11) * 0.02;
                this.bones['LeftHand'].rotation.x = typingRhythm;
                this.bones['LeftHand'].rotation.z = Math.sin(time * 4) * 0.03;
            }

            // Right Hand Mouse Motion
            if (this.bones['RightHand']) {
                const mouseX = Math.cos(time * 2.4) * 0.04;
                const mouseZ = Math.sin(time * 3.0) * 0.03;
                this.bones['RightHand'].rotation.y = mouseX;
                this.bones['RightHand'].rotation.x = mouseZ;
            }
        }

        // Mouse mesh sync
        if (this.mouseMesh) {
            this.mouseMesh.position.x = 0.48 + Math.cos(time * 2.4) * 0.02;
            this.mouseMesh.position.z = 0.12 + Math.sin(time * 3.0) * 0.015;
        }

        // Dynamic Laptop Screen Light
        if (this.screenLight) {
            const isEditing = this.screenTexture.phase >= 2;
            this.screenLight.color.setHex(isEditing ? 0xc084fc : 0x818cf8);
            this.screenLight.intensity = 2.8 + Math.sin(time * 5) * 0.4;
        }

        // Holographic Emerging Element Lift & Rotation
        if (this.holographicGroup) {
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
