import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CharacterStudioScene } from './CharacterStudioScene';

/**
 * 6 Cinematic Shots across normalized movie timeline [0..1]
 * Starting shot (t=0.00) matches the user's exact chosen framing from their screenshot:
 * pos: [-0.32, 0.52, -0.68], target: [-0.28, -0.01, 0.13]
 * The entire workstation, chair, MacBook Pro, dual wing monitors, and developer room fit comfortably
 * with ample breathing room for the headline text on the left.
 */
const CINEMATIC_SHOTS = [
    { t: 0.00, pos: [2.50, 0.60, -2.15], target: [-0.26, -0.08, 0.30] }, // Shot 1 Start: Exact User Chosen View
    { t: 0.16, pos: [2.50, 0.60, -2.15], target: [-0.26, -0.08, 0.30] }, // Shot 1 Hold: Establishing beat
    { t: 0.36, pos: [1.70, 0.48, -1.60], target: [-0.15, -0.06, 0.25] }, // Shot 2: Screen Angle (AI Website Generation)
    { t: 0.56, pos: [0.90, 0.55, -2.40], target: [-0.60, -0.05, 0.50] }, // Shot 3: Editor Angle & Spatial Button Sync
    { t: 0.78, pos: [2.50, 0.60, -2.15], target: [-0.26, -0.08, 0.30] }, // Shot 4: Deployment & Telemetry
    { t: 0.94, pos: [2.50, 0.60, -2.15], target: [-0.26, -0.08, 0.30] }  // Shot 5: Final Reveal & Loop
];

/**
 * Intelligent hardware detection to adaptively optimize GPU load across devices.
 * Caps DPR on Windows laptops with integrated graphics to prevent fill-rate lag.
 */
function getAdaptiveDeviceConfig() {
    try {
        const gl = document.createElement('canvas').getContext('webgl');
        if (!gl) return { dpr: 1.0, isIntegrated: true };

        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        const renderer = dbg ? (gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL_STRING) || '') : '';
        const r = renderer.toLowerCase();

        const isIntegrated =
            r.includes('intel') ||
            r.includes('uhd') ||
            r.includes('iris') ||
            r.includes('hd graphics') ||
            r.includes('mali') ||
            r.includes('adreno') ||
            r.includes('powervr') ||
            r.includes('software') ||
            r.includes('llvmpipe') ||
            r.includes('microsoft basic render');

        const isMobile = window.innerWidth < 768;
        const nativeDpr = window.devicePixelRatio || 1;

        if (isIntegrated || isMobile) {
            return { dpr: Math.min(nativeDpr, 1.15), isIntegrated: true };
        }
        return { dpr: Math.min(nativeDpr, 1.5), isIntegrated: false };
    } catch {
        return { dpr: 1.0, isIntegrated: true };
    }
}

function evaluateCinematicCamera(t) {
    const wrapped = t % 1;
    let a = CINEMATIC_SHOTS[0];
    let b = CINEMATIC_SHOTS[CINEMATIC_SHOTS.length - 1];

    for (let i = 0; i < CINEMATIC_SHOTS.length - 1; i++) {
        if (wrapped >= CINEMATIC_SHOTS[i].t && wrapped <= CINEMATIC_SHOTS[i + 1].t) {
            a = CINEMATIC_SHOTS[i];
            b = CINEMATIC_SHOTS[i + 1];
            break;
        }
    }

    if (wrapped > CINEMATIC_SHOTS[CINEMATIC_SHOTS.length - 1].t) {
        a = CINEMATIC_SHOTS[CINEMATIC_SHOTS.length - 1];
        b = { ...CINEMATIC_SHOTS[0], t: 1.0 };
    }

    const span = Math.max(0.001, b.t - a.t);
    const localT = (wrapped - a.t) / span;
    // Smoothstep easing for silky camera velocity curves
    const ease = localT * localT * (3 - 2 * localT);

    return {
        pos: [
            a.pos[0] + (b.pos[0] - a.pos[0]) * ease,
            a.pos[1] + (b.pos[1] - a.pos[1]) * ease,
            a.pos[2] + (b.pos[2] - a.pos[2]) * ease
        ],
        target: [
            a.target[0] + (b.target[0] - a.target[0]) * ease,
            a.target[1] + (b.target[1] - a.target[1]) * ease,
            a.target[2] + (b.target[2] - a.target[2]) * ease
        ]
    };
}

/**
 * StudioHeroCanvas
 * Dual-Mode 3D Engine:
 * 1. 'cinematic': GSAP timeline choreography across 6 directed shots.
 * 2. 'explore': Unrestricted 360° horizontal & controlled vertical OrbitControls.
 * Never blocks normal page wheel/trackpad scrolling!
 * Play/Pause cleanly freezes/resumes GSAP timeline, AnimationMixer, and screen state in place.
 */
export default function StudioHeroCanvas({
    cameraMode = 'cinematic',
    isPlaying = true,
    seekCommand = null,
    orbitPresetCommand = null,
    zoomCommand = null,
    onProgressChange,
    onModeChange,
    onRotatingChange
}) {
    const containerRef = useRef(null);

    // Stable refs prevent WebGL scene teardown when React state changes
    const cameraModeRef = useRef(cameraMode);
    const isPlayingRef = useRef(isPlaying);
    const onProgressChangeRef = useRef(onProgressChange);
    const onModeChangeRef = useRef(onModeChange);
    const onRotatingChangeRef = useRef(onRotatingChange);
    const controllerApiRef = useRef(null);

    useEffect(() => {
        onRotatingChangeRef.current = onRotatingChange;
    }, [onRotatingChange]);

    useEffect(() => {
        cameraModeRef.current = cameraMode;
        if (controllerApiRef.current) {
            controllerApiRef.current.syncMode(cameraMode);
        }
    }, [cameraMode]);

    useEffect(() => {
        isPlayingRef.current = isPlaying;
        if (controllerApiRef.current) {
            controllerApiRef.current.syncPlaying(isPlaying);
        }
    }, [isPlaying]);

    useEffect(() => {
        onProgressChangeRef.current = onProgressChange;
        onModeChangeRef.current = onModeChange;
    }, [onProgressChange, onModeChange]);

    useEffect(() => {
        if (seekCommand && controllerApiRef.current) {
            controllerApiRef.current.seekTo(seekCommand.progress);
        }
    }, [seekCommand]);

    useEffect(() => {
        if (orbitPresetCommand && controllerApiRef.current) {
            controllerApiRef.current.moveToPreset(orbitPresetCommand.pos, orbitPresetCommand.target);
        }
    }, [orbitPresetCommand]);

    useEffect(() => {
        if (zoomCommand && controllerApiRef.current) {
            controllerApiRef.current.applyZoom(zoomCommand.factor);
        }
    }, [zoomCommand]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        // WebGL availability guard
        try {
            const c = document.createElement('canvas');
            if (!(c.getContext('webgl2') || c.getContext('webgl'))) return;
        } catch {
            return;
        }

        const isMobile = window.innerWidth < 768;
        const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x060711, 0.038); // Clearer depth so posters and room details stay crisp

        const camera = new THREE.PerspectiveCamera(42, width / height, 0.08, 60);
        camera.position.set(...CINEMATIC_SHOTS[0].pos);

        const { dpr: initialDpr } = getAdaptiveDeviceConfig();

        const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: !isMobile,
            powerPreference: 'high-performance'
        });
        renderer.setSize(width, height);
        renderer.setPixelRatio(initialDpr);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.1;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        container.appendChild(renderer.domElement);

        // HDR Studio Environment reflections (makes skin, MacBook Pro, suit, & sunglasses look photoreal!)
        const pmrem = new THREE.PMREMGenerator(renderer);
        const roomEnv = new RoomEnvironment();
        const envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
        scene.environment = envRenderTarget.texture;
        roomEnv.dispose();
        pmrem.dispose();

        // Build complete photorealistic Human + MacBook Pro Studio
        const studio = new CharacterStudioScene(scene, camera);

        // -------------------------------------------------------------
        // 360-Degree OrbitControls Configuration
        // CRITICAL: enableZoom = false ensures wheel/trackpad vertical scroll ALWAYS scrolls the webpage!
        // -------------------------------------------------------------
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.rotateSpeed = 0.85;
        controls.enableZoom = false; // DO NOT block page vertical wheel scrolling!
        controls.enablePan = false;  // Keep character centered as pivot
        controls.minPolarAngle = 0.22;
        controls.maxPolarAngle = Math.PI * 0.49;
        controls.minAzimuthAngle = -Infinity;
        controls.maxAzimuthAngle = Infinity;
        controls.target.set(...CINEMATIC_SHOTS[0].target);

        // Restore touch-action: pan-y AFTER OrbitControls constructor (which sets 'none')
        // so vertical touch swipes scroll the page naturally while horizontal swipes rotate 3D!
        renderer.domElement.style.touchAction = 'pan-y';

        // Track user direct drag interaction & notify when rotating 360°
        let isUserDragging = false;
        let rotationDebounceTimer = null;

        const notifyRotating = (rotating) => {
            if (rotationDebounceTimer) {
                clearTimeout(rotationDebounceTimer);
                rotationDebounceTimer = null;
            }
            if (rotating) {
                onRotatingChangeRef.current?.(true);
            } else {
                rotationDebounceTimer = setTimeout(() => {
                    onRotatingChangeRef.current?.(false);
                    rotationDebounceTimer = null;
                }, 280);
            }
        };

        const handleControlStart = () => {
            isUserDragging = true;
            notifyRotating(true);
            if (cameraModeRef.current !== 'explore') {
                cameraModeRef.current = 'explore';
                onModeChangeRef.current?.('explore');
            }
            ensureLoopRunning();
        };
        const handleControlEnd = () => {
            isUserDragging = false;
            idleFramesCount = 60; // Allow damping to settle smoothly
            notifyRotating(false);
            ensureLoopRunning();
        };
        controls.addEventListener('start', handleControlStart);
        controls.addEventListener('end', handleControlEnd);

        const onWindowPointerUp = () => {
            if (isUserDragging) {
                handleControlEnd();
            }
        };
        window.addEventListener('pointerup', onWindowPointerUp);
        window.addEventListener('pointercancel', onWindowPointerUp);

        // -------------------------------------------------------------
        // Master GSAP Storytelling Timeline (24s cinematic cycle)
        // Strictly pauses/resumes in place without fighting OrbitControls
        // -------------------------------------------------------------
        const movieProxy = { progress: 0 };
        const masterTl = gsap.timeline({
            repeat: -1,
            paused: !isPlayingRef.current
        });

        masterTl.to(movieProxy, {
            progress: 1,
            duration: 24,
            ease: 'none',
            onUpdate: () => {
                onProgressChangeRef.current?.(movieProxy.progress);
            }
        });

        // Deterministic animation time (only advances when isPlaying === true!)
        let animTime = 0;
        let tweeningCameraPreset = false;
        const presetTargetPos = new THREE.Vector3();
        const presetTargetLook = new THREE.Vector3();

        controllerApiRef.current = {
            syncPlaying: (playing) => {
                if (playing) {
                    masterTl.resume();
                } else {
                    masterTl.pause();
                }
                ensureLoopRunning();
            },
            syncMode: (mode) => {
                if (mode === 'cinematic') {
                    tweeningCameraPreset = false;
                }
                ensureLoopRunning();
            },
            seekTo: (progress) => {
                const clamped = Math.max(0, Math.min(0.999, progress));
                movieProxy.progress = clamped;
                masterTl.progress(clamped);
                // Immediately reflect sought camera shot when in cinematic mode even while paused!
                if (cameraModeRef.current === 'cinematic') {
                    const shot = evaluateCinematicCamera(clamped);
                    camera.position.set(...shot.pos);
                    controls.target.set(...shot.target);
                }
                studio.update(animTime, clamped);
                onProgressChangeRef.current?.(clamped);
                ensureLoopRunning();
            },
            moveToPreset: (pos, target) => {
                presetTargetPos.set(...pos);
                presetTargetLook.set(...target);
                tweeningCameraPreset = true;
                notifyRotating(true);
                ensureLoopRunning();
            },
            applyZoom: (factor) => {
                // Smoothly dolly along current camera-to-target vector.
                // FIX: Max distance reduced from 6.5m → 4.2m to keep the camera
                // safely inside room bounds (walls at ±5m Z, ±5.5m X; orbit target
                // is offset ~0.3m from room centre). At 4.2m the camera stays well
                // inside the room at all azimuths, eliminating the poster-backside
                // bug that appeared when the camera exited through a wall plane.
                const offset = camera.position.clone().sub(controls.target);
                const dist = offset.length();
                const nextDist = THREE.MathUtils.clamp(dist * factor, 0.8, 4.2);
                offset.setLength(nextDist);
                camera.position.copy(controls.target).add(offset);
                tweeningCameraPreset = false;
                ensureLoopRunning();
            }
        };

        window.__jumpCamera = (pos, target) => {
            camera.position.set(...pos);
            controls.target.set(...target);
            controls.update();
            ensureLoopRunning();
        };

        const onResize = () => {
            if (!container) return;
            const nw = container.clientWidth || window.innerWidth;
            const nh = container.clientHeight || window.innerHeight;
            camera.aspect = nw / nh;
            camera.updateProjectionMatrix();
            renderer.setSize(nw, nh);
            renderer.setPixelRatio(getAdaptiveDeviceConfig().dpr);
            ensureLoopRunning();
        };
        window.addEventListener('resize', onResize, { passive: true });

        // Demand-based frame render loop with automatic idle power-saving
        let rafId = null;
        let lastTime = performance.now();
        let idleFramesCount = 60;
        const targetShotPos = new THREE.Vector3();
        const targetShotLook = new THREE.Vector3();

        const ensureLoopRunning = () => {
            idleFramesCount = 45;
            if (!rafId && !document.hidden) {
                lastTime = performance.now();
                rafId = requestAnimationFrame(renderLoop);
            }
        };

        const onVisibilityChange = () => {
            if (!document.hidden) {
                ensureLoopRunning();
            }
        };
        document.addEventListener('visibilitychange', onVisibilityChange);

        const renderLoop = () => {
            rafId = null;
            if (document.hidden) return;

            const now = performance.now();
            const delta = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
            lastTime = now;

            const activePlaying = isPlayingRef.current && !prefersReducedMotion;
            if (activePlaying) {
                animTime += delta;
                idleFramesCount = 45;
            } else if (tweeningCameraPreset || isUserDragging) {
                idleFramesCount = 45;
            } else {
                idleFramesCount--;
            }

            // Camera choreography ONLY runs in 'cinematic' mode AND when playing (or smoothly aligning)
            if (cameraModeRef.current === 'cinematic') {
                if (activePlaying) {
                    const shot = evaluateCinematicCamera(movieProxy.progress);
                    targetShotPos.set(...shot.pos);
                    targetShotLook.set(...shot.target);
                    camera.position.lerp(targetShotPos, 0.075);
                    controls.target.lerp(targetShotLook, 0.075);
                }
            } else if (tweeningCameraPreset) {
                // Smooth preset glide in Explore 360° mode (Front / Shoulder / Back / Side)
                camera.position.lerp(presetTargetPos, 0.09);
                controls.target.lerp(presetTargetLook, 0.09);
                if (camera.position.distanceTo(presetTargetPos) < 0.02) {
                    tweeningCameraPreset = false;
                    notifyRotating(false);
                }
            }

            controls.update();

            // Update character skeletal animation, MacBook IDE, wing monitors, and spatial button
            studio.update(animTime, movieProxy.progress);

            renderer.render(scene, camera);

            // Continue loop only while active or settling damping
            if (activePlaying || tweeningCameraPreset || isUserDragging || idleFramesCount > 0) {
                rafId = requestAnimationFrame(renderLoop);
            }
        };

        // Initial render at t=0
        studio.update(0, 0);
        ensureLoopRunning();

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            if (rotationDebounceTimer) clearTimeout(rotationDebounceTimer);
            window.removeEventListener('resize', onResize);
            document.removeEventListener('visibilitychange', onVisibilityChange);
            controls.removeEventListener('start', handleControlStart);
            controls.removeEventListener('end', handleControlEnd);
            window.removeEventListener('pointerup', onWindowPointerUp);
            window.removeEventListener('pointercancel', onWindowPointerUp);
            masterTl.kill();
            controls.dispose();
            envRenderTarget.dispose();
            renderer.dispose();
            if (renderer.domElement && container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement);
            }
            controllerApiRef.current = null;
        };
    }, []); // Empty deps: Scene mounts ONCE cleanly!

    return (
        <div
            ref={containerRef}
            className="absolute inset-0 z-0 overflow-hidden cursor-grab active:cursor-grabbing"
            aria-label="Interactive 3D Code2Cloud Creation Studio — drag to rotate 360 degrees"
        />
    );
}
