import * as THREE from 'three';

/**
 * Wallpaper Categories
 * Easily extensible for future categories
 */
export const WALLPAPER_CATEGORIES = {
    CRICKET: { id: 'cricket', label: 'Cricket Legends', color: '#38bdf8' },
    MESSI: { id: 'messi', label: 'Lionel Messi', color: '#60a5fa' },
    HARRY_POTTER: { id: 'harry_potter', label: 'Harry Potter & Wizarding World', color: '#eab308' },
    CARS: { id: 'cars', label: 'Pixar Cars', color: '#ef4444' },
    DISNEY: { id: 'disney', label: 'Disney Animation', color: '#c084fc' },
    MARVEL: { id: 'marvel', label: 'Marvel & Avengers', color: '#f43f5e' }
};

/**
 * Room Wall Boundaries & Coordinate References
 * Room is 11.0m (X) x 10.0m (Z) x 3.4m (Y), Floor is Y = -0.92
 */
export const WALL_DEFINITIONS = {
    FRONT: { name: 'FRONT_WALL', z: -4.98, rotY: 0, label: 'Front Wall (Facing User)' },
    BACK:  { name: 'BACK_WALL',  z: 4.98,  rotY: Math.PI, label: 'Back Wall (Behind Character)' },
    LEFT:  { name: 'LEFT_WALL',  x: 5.48,  rotY: -Math.PI / 2, label: 'Left Wall (Bookshelf Side)' },
    RIGHT: { name: 'RIGHT_WALL', x: -5.48, rotY: Math.PI / 2, label: 'Right Wall (Window Side)' }
};

/**
 * Master Wallpaper Registry
 * Scalable collection containing all 15 user-provided wallpapers + 5 preserved Marvel artworks.
 * Aspect ratios preserved accurately to prevent any cropping, distortion, or stretching.
 */
export const WALLPAPER_COLLECTION = [
    // ═══════════════════════════════════════════════════════════════════════════
    // 1. FRONT WALL — ICONIC HERO SERIES (Thor -> Messi -> Harry Potter -> Virat Kohli & ABD -> Captain America)
    // ═══════════════════════════════════════════════════════════════════════════
    {
        id: 'thor',
        title: 'Thor — Stormbreaker & Lightning',
        category: WALLPAPER_CATEGORIES.MARVEL.id,
        file: 'thor.jpg',
        url: '/textures/posters/thor.jpg',
        wall: 'FRONT_WALL',
        aspectRatio: 576 / 1024,
        pw: 0.68,
        ph: 1.21,
        pos: [-4.0, 0.90, -4.98],
        rotY: 0,
        frameStyle: 'modern_minimal',
        order: 1
    },
    {
        id: 'messi_world_cup',
        title: 'Lionel Messi — World Champion',
        category: WALLPAPER_CATEGORIES.MESSI.id,
        file: 'messi_world_cup.jpg',
        url: '/textures/posters/messi_world_cup.jpg',
        wall: 'FRONT_WALL',
        aspectRatio: 576 / 1024,
        pw: 0.72,
        ph: 1.28,
        pos: [-2.4, 0.92, -4.98],
        rotY: 0,
        frameStyle: 'gold_leaf',
        order: 2
    },
    {
        id: 'hp_sorting_hat',
        title: 'Harry Potter — The Sorting Hat & Great Hall',
        category: WALLPAPER_CATEGORIES.HARRY_POTTER.id,
        file: 'hp_sorting_hat.jpg',
        url: '/textures/posters/hp_sorting_hat.jpg',
        wall: 'FRONT_WALL',
        aspectRatio: 982 / 1024,
        pw: 0.88,
        ph: 0.92,
        pos: [-0.8, 0.92, -4.98],
        rotY: 0,
        frameStyle: 'gold_leaf',
        order: 3
    },
    {
        id: 'virat_trophy',
        title: 'Virat Kohli — Trophy Glory',
        category: WALLPAPER_CATEGORIES.CRICKET.id,
        file: 'virat_trophy.jpg',
        url: '/textures/posters/virat_trophy.jpg',
        wall: 'FRONT_WALL',
        aspectRatio: 576 / 1024,
        pw: 0.68,
        ph: 1.21,
        pos: [0.8, 0.92, -4.98],
        rotY: 0,
        frameStyle: 'gold_leaf',
        order: 4
    },
    {
        id: 'ab_rcb',
        title: 'AB de Villiers — RCB Red & Gold',
        category: WALLPAPER_CATEGORIES.CRICKET.id,
        file: 'ab_rcb.jpg',
        url: '/textures/posters/ab_rcb.jpg',
        wall: 'FRONT_WALL',
        aspectRatio: 576 / 1024,
        pw: 0.68,
        ph: 1.21,
        pos: [2.4, 0.92, -4.98],
        rotY: 0,
        frameStyle: 'gold_leaf',
        order: 5
    },
    {
        id: 'captain_america',
        title: 'Captain America — I Can Do This All Day',
        category: WALLPAPER_CATEGORIES.MARVEL.id,
        file: 'captain_america.jpg',
        url: '/textures/posters/captain_america.jpg',
        wall: 'FRONT_WALL',
        aspectRatio: 576 / 1024,
        pw: 0.68,
        ph: 1.21,
        pos: [4.0, 0.90, -4.98],
        rotY: 0,
        frameStyle: 'modern_minimal',
        order: 6
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // 2. BACK WALL — CRICKET LEGACY, MESSI MASTERPIECES & MARVEL RELICS
    // ═══════════════════════════════════════════════════════════════════════════
    {
        id: 'ab_pink',
        title: 'AB de Villiers — Pink Jersey #17',
        category: WALLPAPER_CATEGORIES.CRICKET.id,
        file: 'ab_pink.jpg',
        url: '/textures/posters/ab_pink.jpg',
        wall: 'BACK_WALL',
        aspectRatio: 682 / 1024,
        pw: 0.74,
        ph: 1.12,
        pos: [-3.6, 0.90, 4.98],
        rotY: Math.PI,
        frameStyle: 'gallery_obsidian',
        order: 7
    },
    {
        id: 'ab_roar',
        title: 'AB de Villiers — South Africa Roar',
        category: WALLPAPER_CATEGORIES.CRICKET.id,
        file: 'ab_roar.jpg',
        url: '/textures/posters/ab_roar.jpg',
        wall: 'BACK_WALL',
        aspectRatio: 576 / 1024,
        pw: 0.68,
        ph: 1.21,
        pos: [-2.2, 0.90, 4.98],
        rotY: Math.PI,
        frameStyle: 'gallery_obsidian',
        order: 8
    },
    {
        id: 'messi_shirt_lift',
        title: 'Lionel Messi — Bernabéu #10 Silence',
        category: WALLPAPER_CATEGORIES.MESSI.id,
        file: 'messi_shirt_lift.jpg',
        url: '/textures/posters/messi_shirt_lift.jpg',
        wall: 'BACK_WALL',
        aspectRatio: 576 / 1024,
        pw: 0.68,
        ph: 1.21,
        pos: [-0.8, 0.90, 4.98],
        rotY: Math.PI,
        frameStyle: 'gallery_obsidian',
        order: 9
    },
    {
        id: 'messi_celebration',
        title: 'Lionel Messi — Heavenward Tribute',
        category: WALLPAPER_CATEGORIES.MESSI.id,
        file: 'messi_celebration.jpg',
        url: '/textures/posters/messi_celebration.jpg',
        wall: 'BACK_WALL',
        aspectRatio: 576 / 1024,
        pw: 0.68,
        ph: 1.21,
        pos: [0.8, 0.90, 4.98],
        rotY: Math.PI,
        frameStyle: 'gallery_obsidian',
        order: 10
    },
    {
        id: 'virat_collage',
        title: 'Virat Kohli — Legacy Montage',
        category: WALLPAPER_CATEGORIES.CRICKET.id,
        file: 'virat_collage.jpg',
        url: '/textures/posters/virat_collage.jpg',
        wall: 'BACK_WALL',
        aspectRatio: 576 / 1024,
        pw: 0.68,
        ph: 1.21,
        pos: [2.2, 0.90, 4.98],
        rotY: Math.PI,
        frameStyle: 'gallery_obsidian',
        order: 11
    },
    {
        id: 'virat_test',
        title: 'Virat Kohli — The Test Master',
        category: WALLPAPER_CATEGORIES.CRICKET.id,
        file: 'virat_test.jpg',
        url: '/textures/posters/virat_test.jpg',
        wall: 'BACK_WALL',
        aspectRatio: 576 / 1024,
        pw: 0.68,
        ph: 1.21,
        pos: [3.6, 0.90, 4.98],
        rotY: Math.PI,
        frameStyle: 'gallery_obsidian',
        order: 12
    },
    {
        id: 'marvel_relics',
        title: 'Marvel Relics Shelf',
        category: WALLPAPER_CATEGORIES.MARVEL.id,
        file: 'marvel_relics.jpg',
        url: '/textures/posters/marvel_relics.jpg',
        wall: 'BACK_WALL',
        aspectRatio: 576 / 1024,
        pw: 0.88,
        ph: 1.50,
        pos: [0.0, 2.38, 4.98],
        rotY: Math.PI,
        frameStyle: 'modern_minimal',
        order: 13
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // 3. LEFT WALL — HARRY POTTER & SPIDER-MAN (Beside Bookshelf)
    // ═══════════════════════════════════════════════════════════════════════════
    {
        id: 'hp_buckbeak',
        title: 'Buckbeak Flight — Once You Have Tasted Flight',
        category: WALLPAPER_CATEGORIES.HARRY_POTTER.id,
        file: 'hp_buckbeak.jpg',
        url: '/textures/posters/hp_buckbeak.jpg',
        wall: 'LEFT_WALL',
        aspectRatio: 822 / 1024,
        pw: 0.82,
        ph: 1.02,
        pos: [5.48, 0.92, 0.2],
        rotY: -Math.PI / 2,
        frameStyle: 'gold_leaf',
        order: 14
    },
    {
        id: 'hp_golden_trio',
        title: 'Golden Trio — Until The End',
        category: WALLPAPER_CATEGORIES.HARRY_POTTER.id,
        file: 'hp_golden_trio.jpg',
        url: '/textures/posters/hp_golden_trio.jpg',
        wall: 'LEFT_WALL',
        aspectRatio: 576 / 1024,
        pw: 0.68,
        ph: 1.21,
        pos: [5.48, 0.92, 1.8],
        rotY: -Math.PI / 2,
        frameStyle: 'gold_leaf',
        order: 15
    },
    {
        id: 'spiderman',
        title: 'The Amazing Spider-Man Comic Collage',
        category: WALLPAPER_CATEGORIES.MARVEL.id,
        file: 'spiderman.jpg',
        url: '/textures/posters/spiderman.jpg',
        wall: 'LEFT_WALL',
        aspectRatio: 576 / 1024,
        pw: 0.72,
        ph: 1.28,
        pos: [5.48, 0.92, -3.2],
        rotY: -Math.PI / 2,
        frameStyle: 'modern_minimal',
        order: 16
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // 4. RIGHT WALL — PIXAR CARS & DISNEY (Beside Window & Skyline)
    // ═══════════════════════════════════════════════════════════════════════════
    {
        id: 'cars_sunset',
        title: 'McQueen & Mater — Golden Hour Sunset',
        category: WALLPAPER_CATEGORIES.CARS.id,
        file: 'cars_sunset.jpg',
        url: '/textures/posters/cars_sunset.jpg',
        wall: 'RIGHT_WALL',
        aspectRatio: 571 / 1024,
        pw: 0.68,
        ph: 1.22,
        pos: [-5.48, 0.90, -0.4],
        rotY: Math.PI / 2,
        frameStyle: 'neon_racing',
        order: 17
    },
    {
        id: 'cars_sally',
        title: 'McQueen & Sally — Mountain Drive',
        category: WALLPAPER_CATEGORIES.CARS.id,
        file: 'cars_sally.jpg',
        url: '/textures/posters/cars_sally.jpg',
        wall: 'RIGHT_WALL',
        aspectRatio: 576 / 1024,
        pw: 0.68,
        ph: 1.21,
        pos: [-5.48, 0.90, -2.1],
        rotY: Math.PI / 2,
        frameStyle: 'neon_racing',
        order: 18
    },
    {
        id: 'zootopia_duo',
        title: 'Zootopia — Nick Wilde & Judy Hopps',
        category: WALLPAPER_CATEGORIES.DISNEY.id,
        file: 'zootopia_duo.jpg',
        url: '/textures/posters/zootopia_duo.jpg',
        wall: 'RIGHT_WALL',
        aspectRatio: 576 / 1024,
        pw: 0.68,
        ph: 1.21,
        pos: [-5.48, 0.90, -3.7],
        rotY: Math.PI / 2,
        frameStyle: 'gallery_obsidian',
        order: 19
    },
    {
        id: 'ironman_doom',
        title: 'Doctor Doom vs Iron Man',
        category: WALLPAPER_CATEGORIES.MARVEL.id,
        file: 'ironman_doom.jpg',
        url: '/textures/posters/ironman_doom.jpg',
        wall: 'RIGHT_WALL',
        aspectRatio: 576 / 1024,
        pw: 0.72,
        ph: 1.28,
        pos: [-5.48, 0.90, 3.2],
        rotY: Math.PI / 2,
        frameStyle: 'modern_minimal',
        order: 20
    }
];

/**
 * Shared Material Cache
 * Reuses frame and matting materials across all 20 posters to minimize GPU state switches.
 */
class SharedFrameMaterials {
    constructor() {
        this.obsidianFrame = new THREE.MeshStandardMaterial({
            color: 0x161a24,
            metalness: 0.88,
            roughness: 0.22
        });

        this.goldLeafFrame = new THREE.MeshStandardMaterial({
            color: 0xcca43b,
            metalness: 0.92,
            roughness: 0.24
        });

        this.racingFrame = new THREE.MeshStandardMaterial({
            color: 0x1a1d28,
            metalness: 0.85,
            roughness: 0.20
        });

        this.minimalFrame = new THREE.MeshStandardMaterial({
            color: 0x252b3d,
            metalness: 0.80,
            roughness: 0.28
        });

        this.innerBorder = new THREE.MeshStandardMaterial({
            color: 0x141722,
            metalness: 0.35,
            roughness: 0.55
        });

        this.innerGoldBorder = new THREE.MeshStandardMaterial({
            color: 0x8a6e30,
            metalness: 0.85,
            roughness: 0.32
        });
    }

    getFrameMat(style) {
        if (style === 'gold_leaf') return this.goldLeafFrame;
        if (style === 'neon_racing') return this.racingFrame;
        if (style === 'modern_minimal') return this.minimalFrame;
        return this.obsidianFrame;
    }

    getBorderMat(style) {
        if (style === 'gold_leaf') return this.innerGoldBorder;
        return this.innerBorder;
    }
}

/**
 * WallpaperManager
 * Centralized service managing wallpaper loading, layout mounting, querying, and future dynamic mutations.
 */
export class WallpaperManager {
    constructor() {
        this.wallpapers = [...WALLPAPER_COLLECTION];
        this.textureCache = new Map();
        this.textureLoader = new THREE.TextureLoader();
        this.sharedMaterials = new SharedFrameMaterials();
        this.mountedGroups = new Map();
    }

    /**
     * Get all active wallpapers
     */
    getAll() {
        return this.wallpapers;
    }

    /**
     * Get wallpapers filtered by wall
     */
    getByWall(wallName) {
        return this.wallpapers.filter((w) => w.wall === wallName);
    }

    /**
     * Get wallpapers filtered by category
     */
    getByCategory(categoryId) {
        return this.wallpapers.filter((w) => w.category === categoryId);
    }

    /**
     * Add a new wallpaper dynamically
     */
    addWallpaper(wallpaperConfig) {
        this.wallpapers.push(wallpaperConfig);
    }

    /**
     * Remove wallpaper by ID
     */
    removeWallpaper(id) {
        this.wallpapers = this.wallpapers.filter((w) => w.id !== id);
        const group = this.mountedGroups.get(id);
        if (group && group.parent) {
            group.parent.remove(group);
            this.mountedGroups.delete(id);
        }
    }

    /**
     * Update an existing wallpaper's position, wall, frame, or size dynamically (Extensible Room Design API)
     */
    updateWallpaper(id, updates = {}) {
        const wp = this.wallpapers.find((w) => w.id === id);
        if (!wp) return null;
        Object.assign(wp, updates);

        const meshGroup = this.mountedGroups.get(id);
        if (meshGroup) {
            if (updates.pos) meshGroup.position.set(...updates.pos);
            if (updates.rotY !== undefined) meshGroup.rotation.y = updates.rotY;
        }
        return wp;
    }

    /**
     * Get structured manifest of all wallpapers with metadata
     */
    getManifest() {
        return this.wallpapers.map((wp) => ({
            id: wp.id,
            title: wp.title,
            category: wp.category,
            file: wp.file,
            wall: wp.wall,
            pos: wp.pos,
            aspectRatio: wp.aspectRatio,
            frameStyle: wp.frameStyle,
            order: wp.order
        }));
    }

    /**
     * Load texture with caching & mipmapping
     */
    loadTexture(url) {
        if (this.textureCache.has(url)) {
            return this.textureCache.get(url);
        }
        const tex = this.textureLoader.load(url);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        this.textureCache.set(url, tex);
        return tex;
    }

    /**
     * Build an individual 3D framed poster mesh
     *
     * FIX: Posters are offset 0.016m away from the wall plane so the frame box
     * never clips through the wall. The display plane uses THREE.DoubleSide so
     * the artwork remains visible from both sides — prevents the broken "invisible
     * poster" and "back face of frame" artifacts during 360° rotation or zoom-out.
     */
    buildPosterMesh(wp) {
        const pg = new THREE.Group();
        pg.name = `poster_${wp.id}`;

        // Offset the entire poster group 0.016m away from the wall surface so
        // the frame box back face never intersects the wall plane geometry.
        // This eliminates z-fighting and prevents the camera from passing between
        // the wall and the poster back-face during rotation.
        const WALL_OFFSET = 0.016;
        const [px, py, pz] = wp.pos;

        // Determine which axis to offset based on which wall the poster belongs to
        let ox = 0, oz = 0;
        if (wp.wall === 'FRONT_WALL')      oz = +WALL_OFFSET;   // front wall at -Z → push into room (+Z)
        else if (wp.wall === 'BACK_WALL')  oz = -WALL_OFFSET;   // back wall  at +Z → push into room (-Z)
        else if (wp.wall === 'LEFT_WALL')  ox = -WALL_OFFSET;   // left wall  at +X → push into room (-X)
        else if (wp.wall === 'RIGHT_WALL') ox = +WALL_OFFSET;   // right wall at -X → push into room (+X)

        pg.position.set(px + ox, py, pz + oz);
        pg.rotation.y = wp.rotY;

        const frameMat = this.sharedMaterials.getFrameMat(wp.frameStyle);
        const borderMat = this.sharedMaterials.getBorderMat(wp.frameStyle);

        // 1. Outer bevel frame (castShadow = false for zero shadow map overhead)
        const outerFrame = new THREE.Mesh(
            new THREE.BoxGeometry(wp.pw + 0.048, wp.ph + 0.048, 0.024),
            frameMat
        );
        outerFrame.castShadow = false;
        outerFrame.receiveShadow = true;
        pg.add(outerFrame);

        // 2. Inner matting border
        const innerBorder = new THREE.Mesh(
            new THREE.BoxGeometry(wp.pw + 0.012, wp.ph + 0.012, 0.026),
            borderMat
        );
        innerBorder.castShadow = false;
        innerBorder.receiveShadow = true;
        pg.add(innerBorder);

        // 3. High-resolution poster graphic plane (with subtle emissive boost for museum-grade backlit vibrancy)
        // FIX: side: THREE.DoubleSide ensures the poster artwork is ALWAYS visible
        // regardless of which side the camera is viewing from. This prevents the
        // "invisible poster" bug that occurs when the camera briefly exits room bounds
        // during 360° rotation at maximum zoom.
        const tex = this.loadTexture(wp.url);
        const posterMat = new THREE.MeshStandardMaterial({
            map: tex,
            emissive: 0xffffff,
            emissiveMap: tex,
            emissiveIntensity: 0.28,
            roughness: 0.30,
            metalness: 0.04,
            envMapIntensity: 0.65,
            side: THREE.DoubleSide   // ← FIX: artwork visible from both sides
        });

        const display = new THREE.Mesh(
            new THREE.PlaneGeometry(wp.pw, wp.ph),
            posterMat
        );
        display.position.z = 0.014;
        display.castShadow = false;
        display.receiveShadow = true;
        pg.add(display);

        return pg;
    }

    /**
     * Mount all wallpapers onto the parent room 3D scene group
     */
    mountAllToGroup(roomGroup) {
        const posterMasterGroup = new THREE.Group();
        posterMasterGroup.name = 'PersonalWallpaperCollection';

        this.wallpapers.forEach((wp) => {
            const meshGroup = this.buildPosterMesh(wp);
            this.mountedGroups.set(wp.id, meshGroup);
            posterMasterGroup.add(meshGroup);
        });

        roomGroup.add(posterMasterGroup);
        return posterMasterGroup;
    }
}

// Global Singleton for easy import & integration
export const wallpaperManager = new WallpaperManager();
