import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * ThreeHeroCanvas
 * Ultra-high performance, cinematic WebGL scene with Three.js.
 * Renders an interactive 3D universe: perspective grid horizon, floating holographic
 * browser viewports, particle constellations, dynamic lighting, and mouse parallax.
 */
export default function ThreeHeroCanvas() {
    const containerRef = useRef(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        // Check WebGL availability
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            if (!gl) return;
        } catch {
            return;
        }

        // Scene, Camera, Renderer
        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x06060e, 0.035);

        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;

        const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 100);
        camera.position.set(0, 0.4, 6.2);

        const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance'
        });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.1;
        container.appendChild(renderer.domElement);

        // -------------------------------------------------------------
        // Lighting Setup: Multi-point cinematic key, fill, and rim lights
        // -------------------------------------------------------------
        const ambientLight = new THREE.AmbientLight(0x14142b, 2.5);
        scene.add(ambientLight);

        // Key light (Indigo glow)
        const keyLight = new THREE.PointLight(0x6366f1, 4.0, 20);
        keyLight.position.set(3, 4, 4);
        scene.add(keyLight);

        // Fill light (Cyan/Emerald tech glow)
        const fillLight = new THREE.PointLight(0x06b6d4, 3.0, 18);
        fillLight.position.set(-4, -2, 3);
        scene.add(fillLight);

        // Rim backlight (Deep violet)
        const rimLight = new THREE.PointLight(0xa855f7, 3.5, 15);
        rimLight.position.set(0, 3, -2);
        scene.add(rimLight);

        // -------------------------------------------------------------
        // Particle Constellation: 1,000 cosmic dust & data particles
        // -------------------------------------------------------------
        const particleCount = 900;
        const particleGeometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);

        const colorIndigo = new THREE.Color(0x818cf8);
        const colorCyan = new THREE.Color(0x38bdf8);
        const colorPurple = new THREE.Color(0xc084fc);

        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 22;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 16 - 2;

            const chosenColor = Math.random() > 0.6 ? colorIndigo : Math.random() > 0.5 ? colorCyan : colorPurple;
            colors[i * 3] = chosenColor.r;
            colors[i * 3 + 1] = chosenColor.g;
            colors[i * 3 + 2] = chosenColor.b;
        }

        particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        // Create round glow canvas texture for particles
        const particleCanvas = document.createElement('canvas');
        particleCanvas.width = 32;
        particleCanvas.height = 32;
        const pCtx = particleCanvas.getContext('2d');
        const pGradient = pCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
        pGradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        pGradient.addColorStop(0.3, 'rgba(147, 197, 253, 0.8)');
        pGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        pCtx.fillStyle = pGradient;
        pCtx.fillRect(0, 0, 32, 32);

        const particleTexture = new THREE.CanvasTexture(particleCanvas);

        const particleMaterial = new THREE.PointsMaterial({
            size: 0.12,
            vertexColors: true,
            map: particleTexture,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        const particles = new THREE.Points(particleGeometry, particleMaterial);
        scene.add(particles);

        // -------------------------------------------------------------
        // Cyber Grid Floor / Horizon
        // -------------------------------------------------------------
        const gridHelper = new THREE.GridHelper(40, 40, 0x6366f1, 0x1e1e38);
        gridHelper.position.y = -2.8;
        gridHelper.material.transparent = true;
        gridHelper.material.opacity = 0.28;
        scene.add(gridHelper);

        // -------------------------------------------------------------
        // Floating 3D Geometric UI Wireframes & Browser Planes
        // -------------------------------------------------------------
        const group3D = new THREE.Group();
        scene.add(group3D);

        // Main 3D Browser Chassis (Backing Slate)
        const browserFrameGeo = new THREE.BoxGeometry(4.4, 2.7, 0.08);
        const browserFrameMat = new THREE.MeshPhysicalMaterial({
            color: 0x0c0d1c,
            metalness: 0.85,
            roughness: 0.2,
            clearcoat: 1.0,
            clearcoatRoughness: 0.1,
            reflectivity: 0.9,
            transparent: true,
            opacity: 0.92
        });
        const browserFrame = new THREE.Mesh(browserFrameGeo, browserFrameMat);
        browserFrame.position.set(0, 0.15, 0);
        group3D.add(browserFrame);

        // Browser Glowing Bezel / Edge Wireframe
        const edgeGeo = new THREE.EdgesGeometry(browserFrameGeo);
        const edgeMat = new THREE.LineBasicMaterial({
            color: 0x818cf8,
            transparent: true,
            opacity: 0.65
        });
        const wireframeEdges = new THREE.LineSegments(edgeGeo, edgeMat);
        browserFrame.add(wireframeEdges);

        // Secondary Floating Window: Mobile Viewport (Angled Right)
        const mobileFrameGeo = new THREE.BoxGeometry(0.95, 1.85, 0.05);
        const mobileFrameMat = new THREE.MeshPhysicalMaterial({
            color: 0x111328,
            metalness: 0.9,
            roughness: 0.25,
            transparent: true,
            opacity: 0.88
        });
        const mobileFrame = new THREE.Mesh(mobileFrameGeo, mobileFrameMat);
        mobileFrame.position.set(2.8, -0.2, 0.6);
        mobileFrame.rotation.set(-0.05, -0.42, 0.08);
        group3D.add(mobileFrame);

        const mobileEdges = new THREE.LineSegments(
            new THREE.EdgesGeometry(mobileFrameGeo),
            new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7 })
        );
        mobileFrame.add(mobileEdges);

        // Tertiary Floating Window: DOM Properties & Inspector Card (Angled Left)
        const inspectorGeo = new THREE.BoxGeometry(1.25, 1.5, 0.04);
        const inspectorMat = new THREE.MeshPhysicalMaterial({
            color: 0x0e0f22,
            metalness: 0.85,
            roughness: 0.3,
            transparent: true,
            opacity: 0.82
        });
        const inspectorCard = new THREE.Mesh(inspectorGeo, inspectorMat);
        inspectorCard.position.set(-2.75, 0.45, 0.4);
        inspectorCard.rotation.set(0.08, 0.38, -0.06);
        group3D.add(inspectorCard);

        const inspectorEdges = new THREE.LineSegments(
            new THREE.EdgesGeometry(inspectorGeo),
            new THREE.LineBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.65 })
        );
        inspectorCard.add(inspectorEdges);

        // Floating Tech Ring / Energy Orbit around the canvas
        const ringGeo = new THREE.TorusGeometry(3.2, 0.015, 16, 100);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0x6366f1,
            transparent: true,
            opacity: 0.28,
            blending: THREE.AdditiveBlending
        });
        const techRing = new THREE.Mesh(ringGeo, ringMat);
        techRing.rotation.x = Math.PI * 0.42;
        techRing.position.set(0, -0.2, -0.3);
        group3D.add(techRing);

        // Floating Component Shards (Visualizing modular website components in flight)
        const shards = [];
        const shardGeo = new THREE.PlaneGeometry(0.35, 0.22);
        const shardColors = [0x6366f1, 0x06b6d4, 0x8b5cf6, 0x10b981];

        for (let i = 0; i < 7; i++) {
            const shardMat = new THREE.MeshBasicMaterial({
                color: shardColors[i % shardColors.length],
                transparent: true,
                opacity: 0.45,
                side: THREE.DoubleSide,
                blending: THREE.AdditiveBlending
            });
            const shard = new THREE.Mesh(shardGeo, shardMat);
            const angle = (i / 7) * Math.PI * 2;
            const radius = 2.4 + (i % 3) * 0.4;
            shard.position.set(
                Math.cos(angle) * radius,
                Math.sin(angle) * 1.2 + 0.2,
                (Math.random() - 0.5) * 1.5 - 0.2
            );
            shard.rotation.set(Math.random() * 0.5, Math.random() * 0.5, Math.random() * Math.PI);
            shard.userData = {
                angle,
                radius,
                speed: 0.003 + (i % 3) * 0.0015,
                baseY: shard.position.y
            };
            group3D.add(shard);
            shards.push(shard);
        }

        // -------------------------------------------------------------
        // Mouse Tracking & Parallax Smoothing
        // -------------------------------------------------------------
        let targetMouseX = 0;
        let targetMouseY = 0;
        let currentMouseX = 0;
        let currentMouseY = 0;

        const onMouseMove = (e) => {
            const rect = container.getBoundingClientRect();
            targetMouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            targetMouseY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        };

        window.addEventListener('mousemove', onMouseMove, { passive: true });

        // Resize handler
        const onResize = () => {
            if (!container) return;
            const newWidth = container.clientWidth;
            const newHeight = container.clientHeight;
            camera.aspect = newWidth / newHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(newWidth, newHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        };

        window.addEventListener('resize', onResize, { passive: true });

        // -------------------------------------------------------------
        // Render / Animation Loop
        // -------------------------------------------------------------
        let animationFrameId;
        const startTime = performance.now();

        const animate = () => {
            animationFrameId = requestAnimationFrame(animate);

            // Skip rendering if not visible
            if (document.hidden) return;

            const elapsedTime = (performance.now() - startTime) / 1000;

            // Smooth mouse interpolation (Damping lerp)
            currentMouseX += (targetMouseX - currentMouseX) * 0.05;
            currentMouseY += (targetMouseY - currentMouseY) * 0.05;

            // Subtle camera parallax
            camera.position.x = currentMouseX * 0.45;
            camera.position.y = 0.4 + currentMouseY * 0.35;
            camera.lookAt(0, 0.1, 0);

            // Organic levitation for main 3D group
            group3D.rotation.y = currentMouseX * 0.12 + Math.sin(elapsedTime * 0.4) * 0.02;
            group3D.rotation.x = -currentMouseY * 0.1 + Math.cos(elapsedTime * 0.35) * 0.015;
            group3D.position.y = Math.sin(elapsedTime * 0.6) * 0.08;

            // Mobile viewport float
            mobileFrame.position.y = -0.2 + Math.sin(elapsedTime * 0.8 + 1.2) * 0.06;
            mobileFrame.rotation.y = -0.42 + currentMouseX * 0.08;

            // Inspector card float
            inspectorCard.position.y = 0.45 + Math.cos(elapsedTime * 0.7 + 0.6) * 0.06;
            inspectorCard.rotation.y = 0.38 + currentMouseX * 0.08;

            // Orbiting tech ring
            techRing.rotation.z = elapsedTime * 0.05;

            // Orbiting component shards
            shards.forEach((shard) => {
                shard.userData.angle += shard.userData.speed;
                shard.position.x = Math.cos(shard.userData.angle) * shard.userData.radius;
                shard.position.y = shard.userData.baseY + Math.sin(elapsedTime * 1.2 + shard.userData.radius) * 0.1;
                shard.rotation.z += 0.01;
            });

            // Gentle particle drift
            particles.rotation.y = elapsedTime * 0.018;
            particles.rotation.x = currentMouseY * 0.04;

            // Dynamic light oscillation
            keyLight.position.x = 3 + Math.sin(elapsedTime * 0.8) * 1.5;
            fillLight.position.y = -2 + Math.cos(elapsedTime * 0.7) * 1.2;

            renderer.render(scene, camera);
        };

        animate();

        // -------------------------------------------------------------
        // Cleanup on unmount
        // -------------------------------------------------------------
        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('resize', onResize);

            // Cleanly dispose Three.js objects
            particleGeometry.dispose();
            particleMaterial.dispose();
            particleTexture.dispose();
            browserFrameGeo.dispose();
            browserFrameMat.dispose();
            edgeGeo.dispose();
            edgeMat.dispose();
            mobileFrameGeo.dispose();
            mobileFrameMat.dispose();
            inspectorGeo.dispose();
            inspectorMat.dispose();
            ringGeo.dispose();
            ringMat.dispose();
            shardGeo.dispose();

            renderer.dispose();
            if (renderer.domElement && container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement);
            }
        };
    }, []);

    return (
        <div
            ref={containerRef}
            className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
            style={{ opacity: 0.95 }}
            aria-hidden="true"
        />
    );
}
