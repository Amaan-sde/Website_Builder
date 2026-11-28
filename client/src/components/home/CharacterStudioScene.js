import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { LaptopScreenTexture } from './LaptopScreenTexture';
import { buildWorkstationEnvironment } from './WorkstationProps';
import { convertSuitToDeveloperHoodie } from './CharacterOutfitPainter';

/**
 * Retarget a Mixamo/VALID FBX AnimationClip onto a VALID avatar SkinnedMesh skeleton.
 * Transforms root Hips position and quaternion by the FBX Reference bone (-90 deg X Z-up -> Y-up)
 * so the character sits upright facing +Z instead of lying sideways/upside-down.
 */
function retargetValidClip(skinnedMesh, clip, options = {}) {
    const ignoreBones = options.ignoreBones || [];
    const positionMultiplier = options.positionMultiplier ?? 0.01;
    const positionOffset = options.positionOffset ?? 0;
    const refQuat = new THREE.Quaternion(-0.707106769, 0, 0, 0.707106769);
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
 * Modern Tech Founder / AI Engineer Studio:
 * - Realistic adult male entrepreneur dressed in a midnight royal-blue hoodie over matte-black T-shirt
 * - Sculpted 3D relaxed hoodie hood & drawstring geometry attached to torso spine
 * - Thin dark-metal transparent blue-light computer glasses showing focused realistic eyes
 * - Skeletal sitting & natural typing/mouse/head motion via AnimationMixer
 * - 3-Screen Workstation: MacBook Pro (Code2Cloud IDE) + AI Analytics Dashboard + Live Dev Terminal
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
        // Very sparse subtle studio dust specks caught in softboxes
        const pGeo = new THREE.BufferGeometry();
        const pCount = 70;
        const pPos = new Float32Array(pCount * 3);
        for (let i = 0; i < pCount * 3; i += 3) {
            pPos[i] = (Math.random() - 0.5) * 5.5;
            pPos[i + 1] = Math.random() * 2.2 - 0.6;
            pPos[i + 2] = (Math.random() - 0.5) * 5.5;
        }
        pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
        const pMat = new THREE.PointsMaterial({
            size: 0.012,
            color: 0xbfdbfe,
            transparent: true,
            opacity: 0.22,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        this.dustParticles = new THREE.Points(pGeo, pMat);
        this.group.add(this.dustParticles);
    }

    setupStudioLighting() {
        // Warm softbox key light sculpting face, hair, and hoodie folds with natural human skin tones
        const keyLight = new THREE.DirectionalLight(0xfff3e6, 1.55);
        keyLight.position.set(2.0, 3.4, 2.4);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1536, 1536);
        keyLight.shadow.camera.near = 0.5;
        keyLight.shadow.camera.far = 10;
        keyLight.shadow.camera.left = -2.2;
        keyLight.shadow.camera.right = 2.2;
        keyLight.shadow.camera.top = 2.2;
        keyLight.shadow.camera.bottom = -2.2;
        keyLight.shadow.bias = -0.0004;
        this.scene.add(keyLight);

        // Soft, subtle hair and shoulder rim light — repositioned to graze only hair crown and hoodie collar,
        // preventing harsh, artificial light or glare from washing over the MacBook lid
        const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.55);
        rimLight.position.set(-1.8, 3.2, -3.2);
        this.scene.add(rimLight);

        // Gentle studio fill from front-left
        const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.65);
        fillLight.position.set(-2.2, 1.6, 2.0);
        this.scene.add(fillLight);

        // Gentle eye & skin catchlight
        const faceAccent = new THREE.PointLight(0xffedd5, 0.38, 2.6);
        faceAccent.position.set(0.50, 0.42, 0.80);
        this.scene.add(faceAccent);

        // Screen light bouncing softly off character hands, chin, and blue-light lenses
        this.screenLight = new THREE.PointLight(0x60a5fa, 0.95, 1.7);
        this.screenLight.position.set(0.05, 0.02, 0.05);
        this.group.add(this.screenLight);

        // Subtle wing monitor bounce fills
        const leftMonBounce = new THREE.PointLight(0x3b82f6, 0.45, 1.4);
        leftMonBounce.position.set(0.65, 0.08, 0.32);
        this.group.add(leftMonBounce);

        const rightMonBounce = new THREE.PointLight(0x0ea5e9, 0.45, 1.4);
        rightMonBounce.position.set(-0.65, 0.08, 0.25);
        this.group.add(rightMonBounce);

        const hemi = new THREE.HemisphereLight(0xe0e7ff, 0x0a0f1d, 0.48);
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
            model.position.set(0, -0.95, -0.21);
            model.rotation.set(0, 0, 0);

            let primarySkinnedMesh = null;
            let convertedTextures = null;

            model.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                    child.frustumCulled = false;

                    if (child.isSkinnedMesh && !primarySkinnedMesh) {
                        primarySkinnedMesh = child;
                    }

                    if (child.material) {
                        // Transform formal businessman suit texture -> Royal-Blue Hoodie + Matte Black T-Shirt
                        if (!convertedTextures && child.material.map && child.material.name === '_Body') {
                            convertedTextures = convertSuitToDeveloperHoodie(
                                child.material.map,
                                child.material.normalMap
                            );
                        }

                        if (child.material.name === '_Body' && convertedTextures) {
                            child.material.map = convertedTextures.map;
                            child.material.normalMap = convertedTextures.normalMap;
                            // Realistic matte cotton fleece response
                            child.material.roughness = 0.72;
                            child.material.metalness = 0.02;
                            child.material.envMapIntensity = 0.65;
                        } else if (child.name && child.name.toLowerCase().includes('eye')) {
                            // Keep eyes lifelike & glossy so they catch natural studio highlights behind clear lenses
                            child.material.roughness = 0.05;
                            child.material.metalness = 0.05;
                            child.material.envMapIntensity = 1.4;
                        } else {
                            child.material.roughness = 0.62;
                            child.material.metalness = 0.02;
                            child.material.envMapIntensity = 0.75;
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

            // 1. Add physical 3D layered hoodie collar, relaxed back hood drape, inner T-shirt ring & drawstrings
            this.attachHoodieDetails();

            // 2. Attach sleek transparent blue-light computer glasses (NOT dark sunglasses!)
            this.attachBlueLightGlasses();

            this.isCharacterLoaded = true;
        } catch (err) {
            console.error('Failed to load developer character:', err);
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

    /**
     * Adds genuine 3D silhouette depth for a relaxed navy-slate hoodie collar
     * layered flush over a matte black crew-neck T-shirt (no floating shark-fin protrusions).
     */
    attachHoodieDetails() {
        const spine2 = this.bones['Spine2'];
        const neck = this.bones['Neck'];
        if (!spine2) return;

        const neckW = new THREE.Vector3();
        (neck || spine2).getWorldPosition(neckW);
        const spine2WorldQuat = new THREE.Quaternion();
        spine2.getWorldQuaternion(spine2WorldQuat);

        const hoodieGroup = new THREE.Group();
        hoodieGroup.position.copy(spine2.worldToLocal(neckW.clone()));
        hoodieGroup.quaternion.copy(spine2WorldQuat.invert());

        const fleeceMat = new THREE.MeshPhysicalMaterial({
            color: 0x1b2540, // Matched Deep Midnight Navy-Slate Hoodie
            roughness: 0.94,
            metalness: 0.02,
            sheen: 0.45,
            sheenRoughness: 0.75,
            sheenColor: new THREE.Color(0x60a5fa),
            envMapIntensity: 0.45
        });

        const darkTeeMat = new THREE.MeshStandardMaterial({
            color: 0x101218, // Matte Obsidian Inner T-shirt
            roughness: 0.95,
            metalness: 0.0
        });

        const agletMat = new THREE.MeshStandardMaterial({
            color: 0x94a3b8,
            metalness: 0.9,
            roughness: 0.25
        });

        // 1. Inner Collar Seal (recessed slightly back inside neck radius so zero 1mm mesh gap shows on bend)
        const neckSeal = new THREE.Mesh(
            new THREE.CylinderGeometry(4.5, 5.1, 3.0, 24),
            darkTeeMat
        );
        neckSeal.position.set(0, -0.9, -0.75);
        hoodieGroup.add(neckSeal);

        // 2. Seamless Flush Back Hood Drape angled behind trapezius (closed torus with -X tilt so curve sweeps cleanly backward!)
        const hoodRest = new THREE.Mesh(
            new THREE.TorusGeometry(6.1, 0.85, 14, 36),
            fleeceMat
        );
        hoodRest.rotation.x = Math.PI * 0.58;
        hoodRest.scale.set(1.02, 0.78, 0.42);
        hoodRest.position.set(0, -4.1, -2.0);
        hoodRest.castShadow = true;
        hoodieGroup.add(hoodRest);

        // 3. Subtle Flush Hoodie Drawstrings resting close along upper sternum
        [-1.8, 1.8].forEach((dx, idx) => {
            const sign = idx === 0 ? -1 : 1;
            const cord = new THREE.Mesh(
                new THREE.CylinderGeometry(0.20, 0.20, 7.6, 10),
                darkTeeMat
            );
            cord.position.set(dx, -7.2, 6.8);
            cord.rotation.x = 0.08;
            cord.rotation.z = sign * 0.04;
            hoodieGroup.add(cord);

            const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.9, 10), agletMat);
            tip.position.set(dx + sign * 0.16, -11.0, 6.5);
            tip.rotation.x = 0.08;
            hoodieGroup.add(tip);
        });

        spine2.add(hoodieGroup);
    }

    /**
     * Replaces dark sunglasses with subtle modern transparent blue-light computer glasses.
     * Lenses are crystal-clear with slight blue-violet anti-reflective sheen so focused eyes remain visible.
     */
    attachBlueLightGlasses() {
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

            const frontW = midW.clone().add(new THREE.Vector3(0, -0.008, 0.016));
            centerLocal = head.worldToLocal(frontW);
        }

        const glasses = new THREE.Group();
        glasses.position.copy(centerLocal);

        const headWorldQuat = new THREE.Quaternion();
        head.getWorldQuaternion(headWorldQuat);
        glasses.quaternion.copy(headWorldQuat.invert());

        const s = eyeSpan / 6.3;

        // Ultra-thin dark brushed gunmetal/matte black frame
        const thinFrameMat = new THREE.MeshPhysicalMaterial({
            color: 0x1e222e,
            metalness: 0.88,
            roughness: 0.25,
            clearcoat: 0.6,
            envMapIntensity: 1.4
        });

        // Transparent Blue-Light Lens (eyes clearly visible underneath with subtle cyan-blue reflection)
        const transparentBlueLightLensMat = new THREE.MeshPhysicalMaterial({
            color: 0xeef6ff,
            metalness: 0.05,
            roughness: 0.04,
            clearcoat: 1.0,
            clearcoatRoughness: 0.02,
            reflectivity: 0.9,
            transparent: true,
            opacity: 0.14,
            sheen: 1.0,
            sheenColor: new THREE.Color(0x3b82f6),
            emissive: 0x1d4ed8,
            emissiveIntensity: 0.10,
            depthWrite: false
        });

        // Slender Bridge between lenses
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.7 * s, 0.28 * s, 0.26 * s), thinFrameMat);
        bridge.position.set(0, 0.55 * s, 0.05 * s);
        glasses.add(bridge);

        // Left & Right Slender Rectangular-Rounded Frames with Transparent Lenses
        const lw = 4.6 * s;
        const lh = 2.7 * s;
        const barThick = 0.26 * s;

        [-3.05 * s, 3.05 * s].forEach((lx, idx) => {
            const sideSign = idx === 0 ? -1 : 1;
            const eyeGrp = new THREE.Group();
            eyeGrp.position.set(lx, 0, 0);
            eyeGrp.rotation.y = -sideSign * 0.06;

            // Top, bottom, inner, outer slim rim borders (hollow frame silhouette so eyes show cleanly!)
            const topRim = new THREE.Mesh(new THREE.BoxGeometry(lw, barThick, barThick), thinFrameMat);
            topRim.position.y = lh / 2;
            eyeGrp.add(topRim);

            const botRim = new THREE.Mesh(new THREE.BoxGeometry(lw, barThick * 0.85, barThick), thinFrameMat);
            botRim.position.y = -lh / 2;
            eyeGrp.add(botRim);

            const innerRim = new THREE.Mesh(new THREE.BoxGeometry(barThick, lh, barThick), thinFrameMat);
            innerRim.position.x = -sideSign * (lw / 2);
            eyeGrp.add(innerRim);

            const outerRim = new THREE.Mesh(new THREE.BoxGeometry(barThick, lh, barThick), thinFrameMat);
            outerRim.position.x = sideSign * (lw / 2);
            eyeGrp.add(outerRim);

            // Transparent blue-light coated glass lens
            const lens = new THREE.Mesh(new THREE.PlaneGeometry(lw - barThick, lh - barThick), transparentBlueLightLensMat);
            lens.position.z = 0.02 * s;
            eyeGrp.add(lens);

            glasses.add(eyeGrp);
        });

        // Ultra-slim titanium temples extending gently to ears
        const templeGeo = new THREE.BoxGeometry(0.24 * s, 0.28 * s, 10.6 * s);
        [-5.45 * s, 5.45 * s].forEach((tx) => {
            const temple = new THREE.Mesh(templeGeo, thinFrameMat);
            temple.position.set(tx, 0.75 * s, -5.2 * s);
            glasses.add(temple);
        });

        head.add(glasses);
        this.glasses = glasses;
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

        const beamGeo = new THREE.CylinderGeometry(0.01, 0.10, 0.22, 16, 1, true);
        const beamMat = new THREE.MeshBasicMaterial({
            color: 0xa855f7,
            transparent: true,
            opacity: 0.08, // Subtle ethereal beam without casting bright glare on laptop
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
            const breath = Math.sin(animTime * 1.9) * 0.014;
            const subtleNod = Math.sin(animTime * 2.4) * 0.018;

            applyAdditiveEuler('Spine1', 0.10 + breath, 0, 0);
            applyAdditiveEuler('Spine2', 0.06 + breath * 0.5, 0, 0);

            const monitorGlance = progress >= 0.72 ? 0.14 : progress >= 0.25 && progress < 0.42 ? -0.14 : 0;
            applyAdditiveEuler('Neck', 0.12, monitorGlance * 0.35, 0);
            applyAdditiveEuler('Head', 0.15 + subtleNod, monitorGlance * 0.65 + Math.sin(animTime * 0.8) * 0.025, 0);

            applyAdditiveEuler('LeftForeArm', 0.05 + leftTap * 0.4, 0, 0.05);
            applyAdditiveEuler('LeftHand', leftTap, 0, 0);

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
            else this.screenLight.color.setHex(0x60a5fa);
        }

        if (this.dustParticles) {
            this.dustParticles.rotation.y = animTime * 0.02;
        }
    }
}
