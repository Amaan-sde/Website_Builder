import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CharacterStudioScene } from './CharacterStudioScene';

/**
 * StudioHeroCanvas
 * 360-degree interactive camera system powered by OrbitControls:
 * - Full 360° horizontal rotation around the character and workstation via mouse drag or trackpad
 * - Vertical angle limits preventing ground clipping
 * - Smooth inertia damping
 * - Cinematic stage camera presets with smooth transitions
 */
export default function StudioHeroCanvas({ activeStage = 0, onUserInteracted }) {
    const containerRef = useRef(null);
    const studioRef = useRef(null);
    const activeStageRef = useRef(activeStage);
    const isUserDraggingRef = useRef(false);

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
        scene.fog = new THREE.FogExp2(0x060814, 0.038);

        const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
        camera.position.set(1.5, 0.85, 3.2);

        const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance'
        });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.18;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        container.appendChild(renderer.domElement);

        // Instantiate the 3D Human Studio
        const studio = new CharacterStudioScene(scene, camera);
        studioRef.current = studio;

        // -------------------------------------------------------------
        // 360-Degree Orbit Controls Setup
        // -------------------------------------------------------------
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.rotateSpeed = 0.75;
        controls.zoomSpeed = 0.75;
        controls.minDistance = 1.35;
        controls.maxDistance = 5.8;
        controls.minPolarAngle = Math.PI * 0.14; // look down from above
        controls.maxPolarAngle = Math.PI * 0.495; // stops before clipping floor
        controls.target.set(0.2, 0.25, 0.1); // center on character & laptop

        controls.addEventListener('start', () => {
            isUserDraggingRef.current = true;
            if (onUserInteracted) onUserInteracted();
        });

        // -------------------------------------------------------------
        // Cinematic Preset Camera Stages
        // -------------------------------------------------------------
        const STAGE_CAMERAS = [
            // Stage 0: The Idea (Wide establishing view of character at workstation)
            { pos: new THREE.Vector3(1.5, 0.85, 3.2), target: new THREE.Vector3(0.2, 0.25, 0.1) },
            // Stage 1: The Creation (Medium close-up on character and laptop synthesis)
            { pos: new THREE.Vector3(0.85, 0.65, 2.05), target: new THREE.Vector3(0.15, 0.2, -0.05) },
            // Stage 2: The Visual Editor (Over-the-shoulder macro on 3D emerging button)
            { pos: new THREE.Vector3(0.62, 0.52, 1.4), target: new THREE.Vector3(0.24, 0.35, 0.05) },
            // Stage 3: The Deployment (High-angle cinematic view as cloud launches)
            { pos: new THREE.Vector3(1.15, 1.2, 2.5), target: new THREE.Vector3(0.2, 0.42, 0) },
            // Stage 4: The Final Reveal (Wide pull-back epic studio reveal)
            { pos: new THREE.Vector3(2.1, 1.05, 4.2), target: new THREE.Vector3(0, 0.3, 0) }
        ];

        let targetPos = new THREE.Vector3().copy(STAGE_CAMERAS[0].pos);
        let targetLook = new THREE.Vector3().copy(STAGE_CAMERAS[0].target);
        let lastStage = -1;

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

            // When user switches cinematic stage programmatically, smooth transition to preset
            if (currentStage !== lastStage) {
                lastStage = currentStage;
                isUserDraggingRef.current = false;
                targetPos.copy(STAGE_CAMERAS[currentStage].pos);
                targetLook.copy(STAGE_CAMERAS[currentStage].target);
            }

            // If user is not currently orbiting, smoothly glide towards cinematic stage target
            if (!isUserDraggingRef.current) {
                camera.position.lerp(targetPos, 0.04);
                controls.target.lerp(targetLook, 0.04);
            }

            controls.update();

            // Update studio animations (character bones, typing, mouse, screen texture, emerging element)
            studio.update(time, currentStage);

            renderer.render(scene, camera);
        };

        animate();

        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', onResize);
            controls.dispose();
            renderer.dispose();
            if (renderer.domElement && container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement);
            }
        };
    }, [onUserInteracted]);

    return (
        <div
            ref={containerRef}
            className="absolute inset-0 z-0 overflow-hidden cursor-grab active:cursor-grabbing"
            style={{ touchAction: 'pan-y' }}
        />
    );
}
