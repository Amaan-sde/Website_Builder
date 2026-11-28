import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { CharacterStudioScene } from './CharacterStudioScene';

/**
 * StudioHeroCanvas
 * Manages the Three.js viewport, camera staging, mouse parallax,
 * and cinematic camera transitions across the 5 storytelling stages.
 */
export default function StudioHeroCanvas({ activeStage = 0 }) {
    const containerRef = useRef(null);
    const studioRef = useRef(null);
    const activeStageRef = useRef(activeStage);

    useEffect(() => {
        activeStageRef.current = activeStage;
    }, [activeStage]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        // WebGL Check
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            if (!gl) return;
        } catch {
            return;
        }

        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x060714, 0.04);

        const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
        camera.position.set(1.6, 0.95, 3.2);

        const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance'
        });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        container.appendChild(renderer.domElement);

        // Instantiate the Human x AI Creation Studio
        const studio = new CharacterStudioScene(scene, camera);
        studioRef.current = studio;

        // -------------------------------------------------------------
        // Camera Stages: 5 Cinematic Positions & Look-At Targets
        // -------------------------------------------------------------
        const STAGE_CAMERAS = [
            // Stage 0: The Idea (Cinematic medium-wide angle showing character and laptop)
            { pos: new THREE.Vector3(1.6, 0.95, 3.2), look: new THREE.Vector3(0.2, 0.25, 0.1) },
            // Stage 1: The Creation (Closer medium shot on laptop synthesis)
            { pos: new THREE.Vector3(0.9, 0.65, 2.1), look: new THREE.Vector3(0.15, 0.2, -0.05) },
            // Stage 2: The Visual Editor (Over-the-shoulder macro on emerging 3D holographic button)
            { pos: new THREE.Vector3(0.65, 0.55, 1.45), look: new THREE.Vector3(0.24, 0.35, 0.05) },
            // Stage 3: The Deployment (High-angle cinematic view as cloud deploys)
            { pos: new THREE.Vector3(1.2, 1.25, 2.6), look: new THREE.Vector3(0.2, 0.45, 0) },
            // Stage 4: The Final Reveal (Wide pull-back epic studio reveal)
            { pos: new THREE.Vector3(2.2, 1.1, 4.4), look: new THREE.Vector3(0, 0.3, 0) }
        ];

        let currentCamPos = new THREE.Vector3().copy(STAGE_CAMERAS[0].pos);
        let currentCamLook = new THREE.Vector3().copy(STAGE_CAMERAS[0].look);

        // Mouse Parallax
        let targetMouseX = 0;
        let targetMouseY = 0;
        let mouseX = 0;
        let mouseY = 0;

        const onMouseMove = (e) => {
            const rect = container.getBoundingClientRect();
            targetMouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            targetMouseY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        };

        window.addEventListener('mousemove', onMouseMove, { passive: true });

        const onResize = () => {
            if (!container) return;
            const newW = container.clientWidth;
            const newH = container.clientHeight;
            camera.aspect = newW / newH;
            camera.updateProjectionMatrix();
            renderer.setSize(newW, newH);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        };

        window.addEventListener('resize', onResize, { passive: true });

        // Animation Loop
        let animationFrameId;
        const clock = new THREE.Clock();

        const animate = () => {
            animationFrameId = requestAnimationFrame(animate);

            if (document.hidden) return;

            const time = clock.getElapsedTime();
            const currentStage = activeStageRef.current % STAGE_CAMERAS.length;
            const targetCam = STAGE_CAMERAS[currentStage];

            // Smooth mouse interpolation
            mouseX += (targetMouseX - mouseX) * 0.05;
            mouseY += (targetMouseY - mouseY) * 0.05;

            // Smooth camera transition between stages
            currentCamPos.lerp(targetCam.pos, 0.045);
            currentCamLook.lerp(targetCam.look, 0.045);

            // Apply parallax offset to camera position
            camera.position.x = currentCamPos.x + mouseX * 0.25;
            camera.position.y = currentCamPos.y + mouseY * 0.18;
            camera.position.z = currentCamPos.z;
            camera.lookAt(currentCamLook.x, currentCamLook.y, currentCamLook.z);

            // Update studio animations (typing, mouse, screen texture, emerging element)
            studio.update(time, currentStage);

            renderer.render(scene, camera);
        };

        animate();

        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('resize', onResize);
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
            style={{ opacity: 0.98 }}
            aria-hidden="true"
        />
    );
}
