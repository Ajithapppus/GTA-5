let scene, camera, renderer, player, clock;
let isGameRunning = false;
let moveForward = false, moveBackward = false, moveLeft = false, moveRight = false;
const speed = 10.0;

window.initGame = function() {
    if (isGameRunning) return;
    isGameRunning = true;

    const container = document.getElementById('game-canvas-container');
    container.innerHTML = ''; // Clear if any

    // 1. Setup Scene, Camera, Renderer
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050510);
    scene.fog = new THREE.Fog(0x050510, 10, 100);

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, -10);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    clock = new THREE.Clock();

    // 2. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x00f3ff, 0.5);
    dirLight.position.set(-20, 20, 20);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const pinkLight = new THREE.PointLight(0xff00ff, 1, 50);
    pinkLight.position.set(10, 5, 10);
    scene.add(pinkLight);

    // 3. Ground / Road
    const floorGeo = new THREE.PlaneGeometry(200, 200);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Grid helper for city streets feel
    const grid = new THREE.GridHelper(200, 40, 0x00f3ff, 0x222222);
    grid.position.y = 0.01;
    scene.add(grid);

    // 4. Buildings (Low poly city)
    const buildingGeo = new THREE.BoxGeometry(1, 1, 1);
    const buildingMat = new THREE.MeshStandardMaterial({ color: 0x2a2a35, roughness: 0.7 });
    
    for (let i = 0; i < 50; i++) {
        const building = new THREE.Mesh(buildingGeo, buildingMat);
        
        const width = 5 + Math.random() * 10;
        const depth = 5 + Math.random() * 10;
        const height = 10 + Math.random() * 40;
        
        building.scale.set(width, height, depth);
        
        // Random placement avoiding center
        let x = (Math.random() - 0.5) * 150;
        let z = (Math.random() - 0.5) * 150;
        if (Math.abs(x) < 15 && Math.abs(z) < 15) { x += 20; z += 20; }
        
        building.position.set(x, height / 2, z);
        building.castShadow = true;
        building.receiveShadow = true;
        scene.add(building);

        // Neon outline or window
        if (Math.random() > 0.5) {
            const neonMat = new THREE.MeshBasicMaterial({ color: Math.random() > 0.5 ? 0x00f3ff : 0xff00ff });
            const neon = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 1, depth + 0.2), neonMat);
            neon.position.set(x, height * Math.random(), z);
            scene.add(neon);
        }
    }

    // 5. Player Character (Simple shape)
    const playerGeo = new THREE.BoxGeometry(1, 2, 1);
    const playerMat = new THREE.MeshStandardMaterial({ color: 0x00f3ff });
    player = new THREE.Mesh(playerGeo, playerMat);
    player.position.set(0, 1, 0);
    player.castShadow = true;
    scene.add(player);

    // 6. Events
    window.addEventListener('resize', onWindowResize, false);
    document.addEventListener('keydown', onKeyDown, false);
    document.addEventListener('keyup', onKeyUp, false);

    animate();
};

window.stopGame = function() {
    isGameRunning = false;
    window.removeEventListener('resize', onWindowResize);
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('keyup', onKeyUp);
};

function onWindowResize() {
    if (!camera || !renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function onKeyDown(event) {
    switch (event.code) {
        case 'KeyW': case 'ArrowUp': moveForward = true; break;
        case 'KeyS': case 'ArrowDown': moveBackward = true; break;
        case 'KeyA': case 'ArrowLeft': moveLeft = true; break;
        case 'KeyD': case 'ArrowRight': moveRight = true; break;
    }
}

function onKeyUp(event) {
    switch (event.code) {
        case 'KeyW': case 'ArrowUp': moveForward = false; break;
        case 'KeyS': case 'ArrowDown': moveBackward = false; break;
        case 'KeyA': case 'ArrowLeft': moveLeft = false; break;
        case 'KeyD': case 'ArrowRight': moveRight = false; break;
    }
}

function animate() {
    if (!isGameRunning) return;
    requestAnimationFrame(animate);

    const delta = clock.getDelta();

    // Player Movement
    if (player) {
        const direction = new THREE.Vector3();
        if (moveForward) direction.z += 1;
        if (moveBackward) direction.z -= 1;
        if (moveLeft) direction.x += 1;
        if (moveRight) direction.x -= 1;
        
        direction.normalize();
        player.position.addScaledVector(direction, speed * delta);

        // Camera follow
        camera.position.x = player.position.x;
        camera.position.z = player.position.z - 10;
        camera.position.y = player.position.y + 5;
        camera.lookAt(player.position);
    }

    renderer.render(scene, camera);
}
