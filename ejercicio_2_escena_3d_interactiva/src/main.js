/**
 * Ejercicio 2 - Escena 3D Interactiva: Exploración Espacial
 * Examen Final - Computación Visual 2026-I
 * Universidad Nacional de Colombia
 * 
 * Tema: Exploración espacial - Base lunar con rover, astronauta,
 * estación, paneles solares y nave.
 * 
 * Tecnología: Three.js (vanilla, sin bundler)
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ============================================================
// CONFIGURACIÓN GLOBAL
// ============================================================
let scene, camera, renderer, controls;
let clock = new THREE.Clock();

// Objetos de la escena
let rover, astronaut, spaceStation, solarPanels = [];
let spacecraft, stars;
let lunarSurface;

// Estado de animación
let state = {
    orbitSpeed: 1.0,
    sunIntensity: 1.0,
    roverSpeed: 1.0,
    panelsOpen: true,
    spacecraftLaunched: false,
    spacecraftY: 0,
    roverPosition: new THREE.Vector3(0, 0, 0),
    keys: {}
};

// ============================================================
// INICIALIZACIÓN
// ============================================================
function init() {
    // Escena
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050510);
    scene.fog = new THREE.Fog(0x050510, 80, 200);

    // Cámara
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(25, 18, 30);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    // Controles orbitales (cámara interactiva)
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 10;
    controls.maxDistance = 100;
    controls.maxPolarAngle = Math.PI / 2.1;
    controls.target.set(0, 2, 0);

    // Crear escena
    createLighting();
    createStarfield();
    createLunarSurface();
    createSpaceStation();
    createRover();
    createAstronaut();
    createSolarPanels();
    createSpacecraft();
    createCraters();
    createRocks();

    // Eventos
    setupEventListeners();

    // Empezar loop
    animate();
}

// ============================================================
// ILUMINACIÓN
// ============================================================
let sunLight, ambientLight, pointLight;

function createLighting() {
    // Luz solar direccional
    sunLight = new THREE.DirectionalLight(0xfff5e0, 2.0);
    sunLight.position.set(30, 40, 20);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 100;
    sunLight.shadow.camera.left = -40;
    sunLight.shadow.camera.right = 40;
    sunLight.shadow.camera.top = 40;
    sunLight.shadow.camera.bottom = -40;
    scene.add(sunLight);

    // Luz ambiental tenue (simula luz reflejada)
    ambientLight = new THREE.AmbientLight(0x1a1a3a, 0.4);
    scene.add(ambientLight);

    // Luz puntual en la estación
    pointLight = new THREE.PointLight(0x4da8da, 1.5, 20);
    pointLight.position.set(0, 8, 0);
    scene.add(pointLight);

    // Hemisphere light (suelo lunar + cielo)
    const hemiLight = new THREE.HemisphereLight(0x2233aa, 0x443322, 0.3);
    scene.add(hemiLight);
}

// ============================================================
// CAMPO DE ESTRELLAS
// ============================================================
function createStarfield() {
    const starCount = 3000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);

    for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 150 + Math.random() * 50;

        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = Math.abs(r * Math.cos(phi));
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
        sizes[i] = Math.random() * 2 + 0.5;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.5,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.8
    });

    stars = new THREE.Points(geometry, material);
    scene.add(stars);
}

// ============================================================
// SUPERFICIE LUNAR
// ============================================================
function createLunarSurface() {
    // Terreno con displacement
    const geometry = new THREE.PlaneGeometry(120, 120, 100, 100);
    geometry.rotateX(-Math.PI / 2);

    // Deformación procedural del terreno
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const z = positions.getZ(i);
        const y = Math.sin(x * 0.1) * Math.cos(z * 0.1) * 0.5
                + Math.sin(x * 0.3 + z * 0.2) * 0.3
                + (Math.random() - 0.5) * 0.1;
        positions.setY(i, y);
    }
    geometry.computeVertexNormals();

    // Material PBR lunar
    const material = new THREE.MeshStandardMaterial({
        color: 0x8a8a7a,
        roughness: 0.95,
        metalness: 0.05,
        flatShading: false
    });

    lunarSurface = new THREE.Mesh(geometry, material);
    lunarSurface.receiveShadow = true;
    scene.add(lunarSurface);
}

// ============================================================
// CRÁTERES
// ============================================================
function createCraters() {
    const craterPositions = [
        { x: -15, z: -12, r: 4 },
        { x: 20, z: 15, r: 3 },
        { x: -25, z: 10, r: 5 },
        { x: 10, z: -20, r: 3.5 },
        { x: 30, z: -5, r: 2.5 }
    ];

    craterPositions.forEach(pos => {
        const geometry = new THREE.RingGeometry(pos.r * 0.6, pos.r, 32);
        geometry.rotateX(-Math.PI / 2);
        const material = new THREE.MeshStandardMaterial({
            color: 0x5a5a4a,
            roughness: 1.0,
            metalness: 0.0,
            side: THREE.DoubleSide
        });
        const crater = new THREE.Mesh(geometry, material);
        crater.position.set(pos.x, 0.05, pos.z);
        scene.add(crater);

        // Borde del cráter
        const rimGeometry = new THREE.TorusGeometry(pos.r * 0.8, 0.3, 8, 24);
        rimGeometry.rotateX(Math.PI / 2);
        const rimMaterial = new THREE.MeshStandardMaterial({
            color: 0x9a9a8a,
            roughness: 0.9,
            metalness: 0.1
        });
        const rim = new THREE.Mesh(rimGeometry, rimMaterial);
        rim.position.set(pos.x, 0.2, pos.z);
        scene.add(rim);
    });
}

// ============================================================
// ROCAS LUNARES
// ============================================================
function createRocks() {
    const rockMaterial = new THREE.MeshStandardMaterial({
        color: 0x6a6a5a,
        roughness: 0.9,
        metalness: 0.1
    });

    for (let i = 0; i < 30; i++) {
        const size = 0.2 + Math.random() * 0.8;
        const geometry = new THREE.DodecahedronGeometry(size, 0);
        const rock = new THREE.Mesh(geometry, rockMaterial);
        rock.position.set(
            (Math.random() - 0.5) * 80,
            size * 0.3,
            (Math.random() - 0.5) * 80
        );
        rock.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );
        rock.scale.set(
            1 + Math.random() * 0.5,
            0.5 + Math.random() * 0.5,
            1 + Math.random() * 0.5
        );
        rock.castShadow = true;
        scene.add(rock);
    }
}

// ============================================================
// ESTACIÓN ESPACIAL (Jerarquía de objetos)
// ============================================================
function createSpaceStation() {
    spaceStation = new THREE.Group();

    // Módulo central (cilindro)
    const centralModule = new THREE.Mesh(
        new THREE.CylinderGeometry(2, 2, 6, 16),
        new THREE.MeshStandardMaterial({
            color: 0xcccccc,
            roughness: 0.3,
            metalness: 0.8
        })
    );
    centralModule.position.y = 5;
    centralModule.castShadow = true;
    spaceStation.add(centralModule);

    // Domo superior (esfera)
    const dome = new THREE.Mesh(
        new THREE.SphereGeometry(2.2, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({
            color: 0x4488aa,
            roughness: 0.1,
            metalness: 0.3,
            transparent: true,
            opacity: 0.7
        })
    );
    dome.position.y = 8;
    spaceStation.add(dome);

    // Módulos laterales (jerarquía hijo del central)
    const moduloLateral = (x, z, rotY) => {
        const group = new THREE.Group();
        // Conector
        const connector = new THREE.Mesh(
            new THREE.CylinderGeometry(0.3, 0.3, 3, 8),
            new THREE.MeshStandardMaterial({ color: 0x999999, metalness: 0.9, roughness: 0.2 })
        );
        connector.rotation.z = Math.PI / 2;
        group.add(connector);

        // Módulo
        const mod = new THREE.Mesh(
            new THREE.CylinderGeometry(1.2, 1.2, 4, 12),
            new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.7, roughness: 0.3 })
        );
        mod.position.x = 3.5;
        mod.castShadow = true;
        group.add(mod);

        group.position.set(x, 5, z);
        group.rotation.y = rotY;
        return group;
    };

    spaceStation.add(moduloLateral(0, 0, 0));
    spaceStation.add(moduloLateral(0, 0, Math.PI / 2));
    spaceStation.add(moduloLateral(0, 0, Math.PI));
    spaceStation.add(moduloLateral(0, 0, -Math.PI / 2));

    // Patas de soporte
    for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const leg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.2, 3, 6),
            new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.8, roughness: 0.3 })
        );
        leg.position.set(Math.cos(angle) * 1.8, 1.5, Math.sin(angle) * 1.8);
        spaceStation.add(leg);
    }

    // Antena
    const antenna = new THREE.Group();
    const antennaPole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 3, 6),
        new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.9 })
    );
    antennaPole.position.y = 9.5;
    antenna.add(antennaPole);

    const dish = new THREE.Mesh(
        new THREE.SphereGeometry(0.8, 16, 8, 0, Math.PI * 2, 0, Math.PI / 3),
        new THREE.MeshStandardMaterial({ color: 0xeeeeee, metalness: 0.5, roughness: 0.3, side: THREE.DoubleSide })
    );
    dish.position.y = 11;
    dish.rotation.x = Math.PI;
    antenna.add(dish);
    spaceStation.add(antenna);

    // Luz de la estación
    const stationLight = new THREE.PointLight(0x66aaff, 2, 15);
    stationLight.position.y = 8;
    spaceStation.add(stationLight);

    scene.add(spaceStation);
}

// ============================================================
// ROVER LUNAR (Controlado por el usuario)
// ============================================================
function createRover() {
    rover = new THREE.Group();

    // Cuerpo principal
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(3, 1, 2),
        new THREE.MeshStandardMaterial({
            color: 0xd4a843,
            roughness: 0.6,
            metalness: 0.4
        })
    );
    body.position.y = 1.2;
    body.castShadow = true;
    rover.add(body);

    // Cabina
    const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.8, 1.6),
        new THREE.MeshStandardMaterial({
            color: 0x222222,
            roughness: 0.2,
            metalness: 0.6,
            transparent: true,
            opacity: 0.8
        })
    );
    cabin.position.set(0.3, 2, 0);
    rover.add(cabin);

    // Ruedas
    const wheelGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.3, 12);
    const wheelMaterial = new THREE.MeshStandardMaterial({
        color: 0x333333,
        roughness: 0.8,
        metalness: 0.3
    });

    const wheelPositions = [
        { x: -1.2, z: 1.1 }, { x: -1.2, z: -1.1 },
        { x: 1.2, z: 1.1 }, { x: 1.2, z: -1.1 }
    ];

    wheelPositions.forEach(pos => {
        const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(pos.x, 0.5, pos.z);
        wheel.castShadow = true;
        rover.add(wheel);
    });

    // Brazo mecánico
    const arm = new THREE.Group();
    const arm1 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 2, 6),
        new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.8 })
    );
    arm1.position.y = 1;
    arm.add(arm1);

    const arm2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 1.5, 6),
        new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.8 })
    );
    arm2.position.set(0, 2, 0.5);
    arm2.rotation.x = -0.5;
    arm.add(arm2);

    // Cámara/sensor en la punta
    const sensorHead = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.3, 0.3),
        new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.5 })
    );
    sensorHead.position.set(0, 2.5, 1);
    arm.add(sensorHead);

    arm.position.set(-1, 1.7, 0);
    rover.add(arm);
    rover.userData.arm = arm;

    // Posición inicial
    rover.position.set(8, 0, 5);
    scene.add(rover);
}

// ============================================================
// ASTRONAUTA
// ============================================================
function createAstronaut() {
    astronaut = new THREE.Group();

    // Cuerpo (traje)
    const torso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.6, 1.4, 12),
        new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.7, metalness: 0.1 })
    );
    torso.position.y = 2.2;
    astronaut.add(torso);

    // Casco
    const helmet = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.2 })
    );
    helmet.position.y = 3.2;
    astronaut.add(helmet);

    // Visor
    const visor = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 16, 16, 0, Math.PI, 0, Math.PI / 1.5),
        new THREE.MeshStandardMaterial({
            color: 0xcc8800,
            roughness: 0.0,
            metalness: 0.9,
            transparent: true,
            opacity: 0.7
        })
    );
    visor.position.y = 3.25;
    visor.rotation.y = Math.PI;
    astronaut.add(visor);

    // Mochila de vida
    const backpack = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 1.2, 0.4),
        new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: 0.6, metalness: 0.2 })
    );
    backpack.position.set(0, 2.3, -0.5);
    astronaut.add(backpack);

    // Piernas
    [-0.25, 0.25].forEach(x => {
        const leg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.2, 0.22, 1.2, 8),
            new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.7 })
        );
        leg.position.set(x, 1, 0);
        astronaut.add(leg);
    });

    // Brazos
    [-0.7, 0.7].forEach(x => {
        const arm = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.18, 1.0, 8),
            new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.7 })
        );
        arm.position.set(x, 2.2, 0);
        arm.rotation.z = x > 0 ? -0.3 : 0.3;
        astronaut.add(arm);
    });

    astronaut.position.set(4, 0, -3);
    scene.add(astronaut);
}

// ============================================================
// PANELES SOLARES (Animables)
// ============================================================
function createSolarPanels() {
    const panelGroup = new THREE.Group();

    for (let i = 0; i < 4; i++) {
        const panel = new THREE.Group();

        // Poste
        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.1, 0.12, 3, 6),
            new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.8 })
        );
        pole.position.y = 1.5;
        panel.add(pole);

        // Panel solar
        const solarPanel = new THREE.Mesh(
            new THREE.BoxGeometry(2.5, 0.05, 1.5),
            new THREE.MeshStandardMaterial({
                color: 0x1a237e,
                roughness: 0.2,
                metalness: 0.8
            })
        );
        solarPanel.position.y = 3;
        solarPanel.castShadow = true;
        panel.add(solarPanel);
        panel.userData.solarPanel = solarPanel;

        // Posicionar paneles
        panel.position.set(-12 + i * 3, 0, -10);
        solarPanels.push(panel);
        panelGroup.add(panel);
    }

    scene.add(panelGroup);
}

// ============================================================
// NAVE ESPACIAL (Lanzable)
// ============================================================
function createSpacecraft() {
    spacecraft = new THREE.Group();

    // Cuerpo principal (cono + cilindro)
    const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.8, 1.2, 4, 12),
        new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.3, metalness: 0.7 })
    );
    body.position.y = 2;
    spacecraft.add(body);

    // Cono superior
    const nose = new THREE.Mesh(
        new THREE.ConeGeometry(0.8, 1.5, 12),
        new THREE.MeshStandardMaterial({ color: 0xdd3333, roughness: 0.4, metalness: 0.5 })
    );
    nose.position.y = 4.75;
    spacecraft.add(nose);

    // Aletas
    for (let i = 0; i < 3; i++) {
        const fin = new THREE.Mesh(
            new THREE.BoxGeometry(0.1, 1.5, 1),
            new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.6 })
        );
        const angle = (i / 3) * Math.PI * 2;
        fin.position.set(Math.cos(angle) * 1.2, 0.5, Math.sin(angle) * 1.2);
        fin.rotation.y = -angle;
        spacecraft.add(fin);
    }

    // Motor (anillo inferior)
    const engine = new THREE.Mesh(
        new THREE.TorusGeometry(0.9, 0.2, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.9, roughness: 0.2 })
    );
    engine.position.y = 0;
    engine.rotation.x = Math.PI / 2;
    spacecraft.add(engine);

    // Llama (inicialmente oculta)
    const flameGeometry = new THREE.ConeGeometry(0.7, 2, 12);
    const flameMaterial = new THREE.MeshBasicMaterial({
        color: 0xff6600,
        transparent: true,
        opacity: 0.8
    });
    const flame = new THREE.Mesh(flameGeometry, flameMaterial);
    flame.position.y = -1.5;
    flame.rotation.x = Math.PI;
    flame.visible = false;
    spacecraft.add(flame);
    spacecraft.userData.flame = flame;

    spacecraft.position.set(-8, 0, 8);
    scene.add(spacecraft);
}

// ============================================================
// EVENTOS E INTERACCIÓN
// ============================================================
function setupEventListeners() {
    // Teclado
    document.addEventListener('keydown', (e) => {
        state.keys[e.key.toLowerCase()] = true;
        if (e.key.toLowerCase() === 'p') togglePanels();
        if (e.key === ' ') { e.preventDefault(); launchSpacecraft(); }
    });
    document.addEventListener('keyup', (e) => {
        state.keys[e.key.toLowerCase()] = false;
    });

    // UI Controls
    document.getElementById('orbit-speed').addEventListener('input', (e) => {
        state.orbitSpeed = e.target.value / 100;
    });
    document.getElementById('sun-intensity').addEventListener('input', (e) => {
        state.sunIntensity = e.target.value / 100;
        sunLight.intensity = 2.0 * state.sunIntensity;
    });
    document.getElementById('rover-speed').addEventListener('input', (e) => {
        state.roverSpeed = e.target.value / 100;
    });
    document.getElementById('btn-toggle-panels').addEventListener('click', togglePanels);
    document.getElementById('btn-launch').addEventListener('click', launchSpacecraft);
    document.getElementById('btn-reset').addEventListener('click', resetScene);

    // Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

function togglePanels() {
    state.panelsOpen = !state.panelsOpen;
}

function launchSpacecraft() {
    if (!state.spacecraftLaunched) {
        state.spacecraftLaunched = true;
        spacecraft.userData.flame.visible = true;
    }
}

function resetScene() {
    state.spacecraftLaunched = false;
    state.spacecraftY = 0;
    spacecraft.position.set(-8, 0, 8);
    spacecraft.userData.flame.visible = false;
    rover.position.set(8, 0, 5);
    rover.rotation.y = 0;
    state.panelsOpen = true;
}

// ============================================================
// ANIMACIÓN
// ============================================================
function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    const time = clock.getElapsedTime();

    // Actualizar controles
    controls.update();

    // --- Animación del rover (interacción del usuario) ---
    const roverMoveSpeed = 5 * state.roverSpeed * delta;
    if (state.keys['w']) rover.position.z -= roverMoveSpeed;
    if (state.keys['s']) rover.position.z += roverMoveSpeed;
    if (state.keys['a']) rover.position.x -= roverMoveSpeed;
    if (state.keys['d']) rover.position.x += roverMoveSpeed;

    // Rotación del rover hacia la dirección de movimiento
    if (state.keys['w'] || state.keys['s'] || state.keys['a'] || state.keys['d']) {
        const targetAngle = Math.atan2(
            state.keys['d'] ? 1 : state.keys['a'] ? -1 : 0,
            state.keys['s'] ? 1 : state.keys['w'] ? -1 : 0
        );
        rover.rotation.y = THREE.MathUtils.lerp(rover.rotation.y, targetAngle, 0.1);
    }

    // Brazo mecánico del rover oscilando
    if (rover.userData.arm) {
        rover.userData.arm.rotation.x = Math.sin(time * 0.8) * 0.2;
        rover.userData.arm.rotation.z = Math.sin(time * 0.5) * 0.1;
    }

    // --- Animación del astronauta (camina alrededor de la estación) ---
    const astroRadius = 6;
    const astroSpeed = 0.3 * state.orbitSpeed;
    astronaut.position.x = Math.cos(time * astroSpeed) * astroRadius;
    astronaut.position.z = Math.sin(time * astroSpeed) * astroRadius;
    astronaut.rotation.y = -time * astroSpeed + Math.PI / 2;
    // Balanceo al caminar
    astronaut.position.y = Math.abs(Math.sin(time * astroSpeed * 4)) * 0.15;

    // --- Animación de la estación (rotación lenta de la antena) ---
    if (spaceStation.children.length > 6) {
        spaceStation.children[6].rotation.y = time * 0.5 * state.orbitSpeed;
    }

    // --- Animación paneles solares ---
    solarPanels.forEach((panel, i) => {
        const targetRot = state.panelsOpen ? -0.3 : -Math.PI / 2;
        if (panel.userData.solarPanel) {
            panel.userData.solarPanel.rotation.z = THREE.MathUtils.lerp(
                panel.userData.solarPanel.rotation.z,
                targetRot,
                0.02
            );
        }
        // Ligero seguimiento solar
        if (state.panelsOpen) {
            panel.rotation.y = Math.sin(time * 0.2 + i) * 0.1;
        }
    });

    // --- Animación de la nave (lanzamiento) ---
    if (state.spacecraftLaunched) {
        state.spacecraftY += delta * (2 + state.spacecraftY * 0.5);
        spacecraft.position.y = state.spacecraftY;
        spacecraft.rotation.y += delta * 2;
        // Parpadeo de la llama
        spacecraft.userData.flame.material.opacity = 0.6 + Math.random() * 0.4;
        spacecraft.userData.flame.scale.setScalar(0.8 + Math.random() * 0.4);

        // Reset si sale del view
        if (state.spacecraftY > 80) {
            state.spacecraftLaunched = false;
            state.spacecraftY = 0;
            spacecraft.position.set(-8, 0, 8);
            spacecraft.rotation.y = 0;
            spacecraft.userData.flame.visible = false;
        }
    }

    // --- Rotación lenta de las estrellas ---
    stars.rotation.y += delta * 0.01 * state.orbitSpeed;

    // --- Interacción entre personajes: astronauta "mira" al rover ---
    const dirToRover = new THREE.Vector3()
        .subVectors(rover.position, astronaut.position)
        .normalize();
    const distToRover = astronaut.position.distanceTo(rover.position);

    // Si están cerca, el astronauta se gira hacia el rover
    if (distToRover < 10) {
        const lookAngle = Math.atan2(dirToRover.x, dirToRover.z);
        astronaut.rotation.y = THREE.MathUtils.lerp(astronaut.rotation.y, lookAngle, 0.05);
    }

    // Pulso de luz de la estación
    pointLight.intensity = 1.5 + Math.sin(time * 2) * 0.5;

    renderer.render(scene, camera);
}

// ============================================================
// INICIO
// ============================================================
init();
