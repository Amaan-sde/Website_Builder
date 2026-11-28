import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { LaptopScreenTexture } from './LaptopScreenTexture';
import { buildWorkstationEnvironment } from './WorkstationProps';

/**
 * Retarget a Mixamo/VALID FBX AnimationClip onto a VALID avatar SkinnedMesh skeleton.
 * Transforms root Hips position and quaternion by the FBX Reference bone (-90 deg X Z-up -> Y-up)
 * so the character sits upright facing +Z instead of lying sideways/upside-down.
 */
function retargetValidClip(skinnedMesh, clip, options = {}) {
    const ignoreBones = options.ignoreBones || [];
    const positionMultiplier = options.positionMultiplier ?? 0.01;
    const positionOffset = options.positionOffset ?? 0;
    const refQuat = new THREE.Quaternion(-0.707106769, 0, 0, 0.707106769); // -90 deg around X
    const tracks = [];
    const skeletonBones = skinnedMesh.skeleton ? skinnedMesh.skeleton.bones : [];

    const findBone = (name) => skeletonBones.find((b) => b.name === name);

    clip.tracks.forEach((track) => {
        const [rawBone, propName] = track.name.split('.');
        const boneName = rawBone.replace(/^mixamorig\d*:/, '');
        if (ignoreBones.includes(boneName)) return;
        if (!findBone(boneName)) return;

        if (track instanceof THREE.VectorKeyframeTrack && propName === 'position' && boneName === 'Hips') {
            const values = new Float32Array(track.values.length);
            const v = new THREE.Vector3();
            for (let i = 0; i < track.values.length; i += 3) {
                v.set(
                    track.values[i] * positionMultiplier,
                    track.values[i + 1] * positionMultiplier,
                    track.values[i + 2] * positionMultiplier
                ).applyQuaternion(refQuat);
                v.z += positionOffset;
                values[i] = v.x;
                values[i + 1] = v.y;
                values[i + 2] = v.z;
            }
            tracks.push(new THREE.VectorKeyframeTrack(`${boneName}.position`, track.times, values));
        } else if (track instanceof THREE.QuaternionKeyframeTrack && propName === 'quaternion') {
            const values = new Float32Array(track.values);
            if (boneName === 'Hips') {
                const q = new THREE.Quaternion();
                for (let i = 0; i < values.length; i += 4) {
                    q.fromArray(values, i).premultiply(refQuat).toArray(values, i);
                }
            }
            tracks.push(new THREE.QuaternionKeyframeTrack(`${boneName}.quaternion`, track.times, values));
        }
    });

    return new THREE.AnimationClip(clip.name || 'SittingIdle', clip.duration, tracks);
}

/**
 * CharacterStudioScene
 * Photorealistic AAA 3D Studio featuring:
 * - Rigged adult male tech entrepreneur (MENA_M_1_Busi.glb with MeshoptDecoder + PBR shading)
 * - Properly retargeted Mixamo/VALID SittingIdle_man skeletal animation via AnimationMixer
 * - Custom polarized black designer sunglasses calibrated directly onto eyes
 * - Natural subtle typing, mouse navigation, breathing, and screen-gaze motion
 * - Executive workstation with Space Black MacBook Pro 16" & dual studio monitors
 * - Spatial 3D emerging CTA component during Visual Editor phase
 */
export class CharacterStudioScene {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;

        this.screenTexture = new LaptopScreenTexture();
        this.group = new THREE.Group();
        this.scene.add(this.group);

        this.bones = {};
        this.characterModel = null;
        this.mixer = null;
        this.sittingAction = null;
        this.isCharacterLoaded = false;
        this.holographicParts = {};
        this.workstation = null;

        this.workstation = buildWorkstationEnvironment(this.group, this.screenTexture);
        this.buildHolographicEmergingElement();
        this.setupStudioLighting();
        this.buildAmbientParticles();
        this.loadCharacterAndAnimation();
    }

    buildAmbientParticles() {
        const pGeo = new THREE.BufferGeometry();
        const pCount = 140;
        const pPos = new Float32Array(pCount * 3);
        for (let i = 0; i < pCount * 3; i += 3) {
            pPos[i] = (Math.random() - 0.5) * 6;
            pPos[i + 1] = Math.random() * 2.6 - 0.8;
            pPos[i + 2] = (Math.random() - 0.5) * 6;
        }
        pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
        const pMat = new THREE.PointsMaterial({
            size: 0.016,
            color: 0xc7d2fe,
            transparent: true,
            opacity: 0.30,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        this.dustParticles = new THREE.Points(pGeo, pMat);
        this.group.add(this.dustParticles);
    }

    setupStudioLighting() {
        // Controlled cinematic warm studio key light (preserves rich skin texture, pores & beard shadows without blow-out)
        const keyLight = new THREE.DirectionalLight(0xffe8d6, 1.85);
        keyLight.position.set(2.4, 3.6, 2.8);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(2048, 2048);
        keyLight.shadow.camera.near = 0.5;
        keyLight.shadow.camera.far = 12;
        keyLight.shadow.camera.left = -2.5;
        keyLight.shadow.camera.right = 2.5;
        keyLight.shadow.camera.top = 2.5;
        keyLight.shadow.camera.bottom = -2.5;
        keyLight.shadow.bias = -0.0005;
        this.scene.add(keyLight);

        // Cool back-rim light separating silhouette from studio floor
        const rimLight = new THREE.DirectionalLight(0x38bdf8, 2.4);
        rimLight.position.set(-2.6, 2.4, -2.5);
        this.scene.add(rimLight);

        // Balanced side studio fill
        const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.95);
        fillLight.position.set(-2.4, 1.6, 2.2);
        this.scene.add(fillLight);

        // Gentle warm catchlight for skin eyes & titanium sunglasses reflections
        const faceAccent = new THREE.PointLight(0xfef3c7, 0.55, 3.0);
        faceAccent.position.set(0.6, 0.45, 0.85);
        this.scene.add(faceAccent);

        // Reactive MacBook screen illumination onto character hands & chest
        this.screenLight = new THREE.PointLight(0x818cf8, 1.25, 1.8);
        this.screenLight.position.set(0.05, 0.02, 0.05);
        this.group.add(this.screenLight);

        const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.48);
        this.scene.add(hemi);
    }

    async loadCharacterAndAnimation() {
        try {
            await MeshoptDecoder.ready;

            const gltfLoader = new GLTFLoader();
            gltfLoader.setMeshoptDecoder(MeshoptDecoder);
            const fbxLoader = new FBXLoader();

            const [gltf, fbxSitting] = await Promise.all([
                gltfLoader.loadAsync('/models/character.glb'),
                fbxLoader.loadAsync('/models/SittingIdle_man.fbx')
            ]);

            const model = gltf.scene;
            this.characterModel = model;

            // Ergonomic seated positioning calibrated to workstation coordinates:
            // Hand bones in SittingIdle rest at y ≈ +0.75m above model origin, Hips at +0.62m
            // Putting model origin at y = -0.95m places Hips at -0.33m (chair cushion -0.45m) and hands right at desk -0.20m!
            model.position.set(0, -0.95, -0.21);
            model.rotation.set(0, 0, 0);

            let primarySkinnedMesh = null;

            model.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                    // CRITICAL: prevent frustum culling when skeletal animation transforms bounds
                    child.frustumCulled = false;

                    if (child.isSkinnedMesh && !primarySkinnedMesh) {
                        primarySkinnedMesh = child;
                    }

                    if (child.material) {
                        child.material.envMapIntensity = 0.95;
                        if (child.name && child.name.toLowerCase().includes('eye')) {
                            child.material.roughness = 0.08;
                            child.material.metalness = 0.05;
                        } else {
                            child.material.roughness = 0.58;
                            child.material.metalness = 0.04;
                        }
                        child.material.needsUpdate = true;
                    }
                }

                if (child.isBone) {
                    this.bones[child.name] = child;
                }
            });

            this.group.add(model);

            if (primarySkinnedMesh && fbxSitting && fbxSitting.animations?.length > 0) {
                const rawClip = fbxSitting.animations[0];
                const retargetedClip = retargetValidClip(primarySkinnedMesh, rawClip, {
                    ignoreBones: [
                        'Spine1', 'Spine2', 'Neck', 'Head',
                        'LeftEye', 'LeftEye_end', 'LeftEye_end_end',
                        'RightEye', 'RightEye_end', 'RightEye_end_end'
                    ],
                    positionMultiplier: 0.01,
                    positionOffset: 0
                });

                this.mixer = new THREE.AnimationMixer(model);
                this.sittingAction = this.mixer.clipAction(retargetedClip);
                this.sittingAction.play();
                this.mixer.setTime(0);
            }

            model.updateMatrixWorld(true);
            this.captureBaseBoneRotations();
            this.attachCalibratedSunglasses();

            this.isCharacterLoaded = true;
        } catch (err) {
            console.error('Failed to load photorealistic character or animation:', err);
        }
    }

    captureBaseBoneRotations() {
        this.baseQuats = {};
        [
            'Head', 'Neck', 'Spine1', 'Spine2',
            'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand',
            'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand'
        ].forEach((name) => {
            if (this.bones[name]) {
                this.baseQuats[name] = this.bones[name].quaternion.clone();
            }
        });
    }

    attachCalibratedSunglasses() {
        const head = this.bones['Head'];
        const leftEye = this.bones['LeftEye'];
        const rightEye = this.bones['RightEye'];
        if (!head) return;

        let centerLocal = new THREE.Vector3(6.2, 8.2, 0);
        let eyeSpan = 6.3;

        if (leftEye && rightEye) {
            const lw = new THREE.Vector3();
            const rw = new THREE.Vector3();
            leftEye.getWorldPosition(lw);
            rightEye.getWorldPosition(rw);
            const midW = lw.clone().add(rw).multiplyScalar(0.5);

            const worldDist = lw.distanceTo(rw);
            const headWorldScale = new THREE.Vector3();
            head.getWorldScale(headWorldScale);
            eyeSpan = worldDist / (headWorldScale.x || 0.01);

            // Snug fit slightly lower onto nose bridge right over eyeballs
            const frontW = midW.clone().add(new THREE.Vector3(0, -0.011, 0.015));
            centerLocal = head.worldToLocal(frontW);
        }

        const glasses = new THREE.Group();
        glasses.position.copy(centerLocal);

        const headWorldQuat = new THREE.Quaternion();
        head.getWorldQuaternion(headWorldQuat);
        glasses.quaternion.copy(headWorldQuat.invert());

        const s = eyeSpan / 6.3;
        const frameMat = new THREE.MeshPhysicalMaterial({
            color: 0x0a0b10,
            metalness: 0.94,
            roughness: 0.16,
            clearcoat: 0.9,
            envMapIntensity: 1.6
        });

        const lensMat = new THREE.MeshPhysicalMaterial({
            color: 0x05060b,
            metalness: 0.98,
            roughness: 0.02,
            clearcoat: 1.0,
            clearcoatRoughness: 0.02,
            reflectivity: 1.0,
            envMapIntensity: 2.5
        });

        const browbar = new THREE.Mesh(new THREE.BoxGeometry(13.6 * s, 0.65 * s, 0.6 * s), frameMat);
        browbar.position.set(0, 1.45 * s, 0.15 * s);
        glasses.add(browbar);

        const lensGeo = new THREE.BoxGeometry(5.1 * s, 3.0 * s, 0.35 * s);
        const rimGeo = new THREE.BoxGeometry(5.4 * s, 3.3 * s, 0.25 * s);

        [-3.25 * s, 3.25 * s].forEach((lx, idx) => {
            const sideSign = idx === 0 ? -1 : 1;
            const lensGrp = new THREE.Group();
            lensGrp.position.set(lx, 0, 0);
            lensGrp.rotation.y = -sideSign * 0.1;

            const rim = new THREE.Mesh(rimGeo, frameMat);
            rim.position.z = -0.1 * s;
            lensGrp.add(rim);

            const lens = new THREE.Mesh(lensGeo, lensMat);
            lens.position.z = 0.05 * s;
            lensGrp.add(lens);

            glasses.add(lensGrp);
        });

        const templeGeo = new THREE.BoxGeometry(0.42 * s, 0.58 * s, 11.0 * s);
        [-6.5 * s, 6.5 * s].forEach((tx) => {
            const temple = new THREE.Mesh(templeGeo, frameMat);
            temple.position.set(tx, 1.05 * s, -5.4 * s);
            glasses.add(temple);
        });

        head.add(glasses);
        this.sunglasses = glasses;
    }

    buildHolographicEmergingElement() {
        const holoGroup = new THREE.Group();
        holoGroup.position.set(0.05, 0.18, 0.28);

        const btnGeo = new THREE.BoxGeometry(0.36, 0.095, 0.018);
        const btnMat = new THREE.MeshPhysicalMaterial({
            color: 0xf97316,
            metalness: 0.25,
            roughness: 0.15,
            clearcoat: 1.0,
            emissive: 0xf97316,
            emissiveIntensity: 0.35,
            transparent: true,
            opacity: 0.94
        });
        const holoButton = new THREE.Mesh(btnGeo, btnMat);
        holoGroup.add(holoButton);
        this.holographicParts.button = holoButton;
        this.holographicParts.btnMat = btnMat;

        // Sharp UI Button Label on front & back faces of emerging 3D button
        const labelCanvas = document.createElement('canvas');
        labelCanvas.width = 512;
        labelCanvas.height = 128;
        const lCtx = labelCanvas.getContext('2d');
        lCtx.clearRect(0, 0, 512, 128);
        lCtx.fillStyle = '#ffffff';
        lCtx.font = 'bold 34px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        lCtx.textAlign = 'center';
        lCtx.textBaseline = 'middle';
        lCtx.fillText('RESERVE CHASSIS →', 256, 64);

        const labelTex = new THREE.CanvasTexture(labelCanvas);
        labelTex.colorSpace = THREE.SRGBColorSpace;
        const labelMat = new THREE.MeshBasicMaterial({ map: labelTex, transparent: true, toneMapped: false });

        const frontLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.085), labelMat);
        frontLabel.position.z = 0.010;
        holoButton.add(frontLabel);

        const backLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.085), labelMat);
        backLabel.position.z = -0.010;
        backLabel.rotation.y = Math.PI;
        holoButton.add(backLabel);

        const wireMat = new THREE.LineBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.9 });
        holoButton.add(new THREE.LineSegments(new THREE.EdgesGeometry(btnGeo), wireMat));

        const tagCanvas = document.createElement('canvas');
        tagCanvas.width = 256;
        tagCanvas.height = 64;
        const tCtx = tagCanvas.getContext('2d');
        tCtx.fillStyle = '#7c3aed';
        tCtx.beginPath(); tCtx.roundRect(4, 4, 248, 56, 12); tCtx.fill();
        tCtx.fillStyle = '#ffffff';
        tCtx.font = 'bold 20px "JetBrains Mono", monospace';
        tCtx.fillText('<button.cta-primary>', 18, 40);

        const tagTex = new THREE.CanvasTexture(tagCanvas);
        tagTex.colorSpace = THREE.SRGBColorSpace;
        const tagPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(0.24, 0.06),
            new THREE.MeshBasicMaterial({ map: tagTex, transparent: true, side: THREE.DoubleSide, toneMapped: false })
        );
        tagPlane.position.set(-0.04, 0.082, 0);
        holoButton.add(tagPlane);

        const beamGeo = new THREE.CylinderGeometry(0.01, 0.12, 0.28, 16, 1, true);
        const beamMat = new THREE.MeshBasicMaterial({
            color: 0xa855f7,
            transparent: true,
            opacity: 0.22,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.y = -0.15;
        holoGroup.add(beam);
        this.holographicParts.beam = beam;

        const palCanvas = document.createElement('canvas');
        palCanvas.width = 256;
        palCanvas.height = 192;
        const pCtx = palCanvas.getContext('2d');
        pCtx.fillStyle = 'rgba(13, 15, 30, 0.92)';
        pCtx.beginPath(); pCtx.roundRect(2, 2, 252, 188, 16); pCtx.fill();
        pCtx.strokeStyle = '#a855f7';
        pCtx.lineWidth = 3;
        pCtx.stroke();

        pCtx.fillStyle = '#c084fc';
        pCtx.font = 'bold 16px "JetBrains Mono", monospace';
        pCtx.fillText('VISUAL EDITOR SYNC', 20, 36);
        pCtx.fillStyle = '#ffffff';
        pCtx.font = '14px monospace';
        pCtx.fillText('Accent: Orange -> Violet', 20, 74);
        pCtx.fillText('Radius: 8px -> 18px', 20, 106);
        pCtx.fillText('Padding: 14px 34px', 20, 138);
        pCtx.fillStyle = '#34d399';
        pCtx.font = 'bold 13px monospace';
        pCtx.fillText('LIVE CODE SYNC: ACTIVE', 20, 170);

        const palTex = new THREE.CanvasTexture(palCanvas);
        palTex.colorSpace = THREE.SRGBColorSpace;
        const palMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(0.30, 0.22),
            new THREE.MeshBasicMaterial({ map: palTex, transparent: true, side: THREE.DoubleSide, toneMapped: false })
        );
        palMesh.position.set(0.38, 0.04, 0.04);
        palMesh.rotation.y = -0.35;
        holoGroup.add(palMesh);

        holoGroup.rotation.y = Math.PI;
        holoGroup.scale.setScalar(0.001);
        this.group.add(holoGroup);
        this.holographicGroup = holoGroup;
    }

    update(animTime, progress) {
        this.screenTexture.updateByProgress(progress);

        if (this.mixer && this.sittingAction) {
            this.mixer.setTime(animTime);
        }

        // Apply subtle, natural working motion on top of SittingIdle_man's already-seated arm pose!
        // Note: SittingIdle_man places LeftHand at (+0.17, 0.75, 0.32) & RightHand at (-0.17, 0.75, 0.35).
        // We add ONLY gentle natural ergonomic micro-oscillations (zero extreme angles!).
        if (this.isCharacterLoaded && this.baseQuats) {
            const qTmp = new THREE.Quaternion();
            const eTmp = new THREE.Euler();

            const applyAdditiveEuler = (boneName, rx, ry, rz) => {
                const bone = this.bones[boneName];
                const base = this.baseQuats[boneName];
                if (!bone || !base) return;
                eTmp.set(rx, ry, rz, 'XYZ');
                qTmp.setFromEuler(eTmp);
                bone.quaternion.copy(base).multiply(qTmp);
            };

            const isWorking = progress < 0.88;
            const leftTap = isWorking ? Math.sin(animTime * 11.5) * 0.045 : 0;
            const rightMouse = isWorking ? Math.sin(animTime * 2.1) * 0.055 : 0;
            const breath = Math.sin(animTime * 1.9) * 0.015;
            const subtleNod = Math.sin(animTime * 2.5) * 0.022;

            // Gentle forward focus lean toward the MacBook Pro screen
            applyAdditiveEuler('Spine1', 0.10 + breath, 0, 0);
            applyAdditiveEuler('Spine2', 0.06 + breath * 0.5, 0, 0);

            // Gaze shifts naturally down onto MacBook XDR screen & subtle glances left/right toward wing monitors
            const monitorGlance = progress >= 0.72 ? 0.14 : progress >= 0.25 && progress < 0.42 ? -0.14 : 0;
            applyAdditiveEuler('Neck', 0.12, monitorGlance * 0.35, 0);
            applyAdditiveEuler('Head', 0.15 + subtleNod, monitorGlance * 0.65 + Math.sin(animTime * 0.8) * 0.03, 0);

            // Left Hand subtle active typing over MacBook keyboard
            applyAdditiveEuler('LeftForeArm', 0.05 + leftTap * 0.4, 0, 0.05);
            applyAdditiveEuler('LeftHand', leftTap, 0, 0);

            // Right Hand subtle mouse navigation
            applyAdditiveEuler('RightArm', 0, -0.06 + rightMouse * 0.3, 0.06);
            applyAdditiveEuler('RightForeArm', 0.04, rightMouse, 0);
            applyAdditiveEuler('RightHand', 0, rightMouse * 0.6, 0);
        }

        if (this.workstation?.mouseGroup) {
            this.workstation.mouseGroup.position.x = -0.28 + Math.sin(animTime * 2.1) * 0.016;
            this.workstation.mouseGroup.position.z = -0.14 + Math.cos(animTime * 1.6) * 0.012;
        }

        if (this.holographicGroup && this.holographicParts.button && this.holographicParts.btnMat) {
            let holoStrength = 0;
            if (progress >= 0.44 && progress <= 0.73) {
                if (progress < 0.51) holoStrength = (progress - 0.44) / 0.07;
                else if (progress > 0.66) holoStrength = (0.73 - progress) / 0.07;
                else holoStrength = 1;
            }
            const eased = holoStrength * holoStrength * (3 - 2 * holoStrength);
            this.holographicGroup.scale.setScalar(Math.max(0.001, eased));
            this.holographicGroup.position.y = 0.05 + eased * 0.24 + Math.sin(animTime * 2.4) * 0.012 * eased;

            const editRatio = Math.min(1, Math.max(0, (progress - 0.50) / 0.10));
            const activeCol = new THREE.Color(0xf97316).lerp(new THREE.Color(0x8b5cf6), editRatio);
            this.holographicParts.btnMat.color.copy(activeCol);
            this.holographicParts.btnMat.emissive.copy(activeCol);
            this.holographicParts.button.rotation.y = Math.sin(animTime * 1.4) * 0.08 * eased;
        }

        if (this.screenLight) {
            if (progress >= 0.72) this.screenLight.color.setHex(0x10b981);
            else if (progress >= 0.50) this.screenLight.color.setHex(0x8b5cf6);
            else this.screenLight.color.setHex(0x6366f1);
        }

        if (this.dustParticles) {
            this.dustParticles.rotation.y = animTime * 0.025;
        }
    }
}
