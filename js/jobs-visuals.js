// Three.js Setup for Jobs Page (Ascending Data Streams)
const canvasContainer = document.getElementById('canvas-container');

if (canvasContainer) {
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050505, 0.002);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
    camera.position.z = 100;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    canvasContainer.appendChild(renderer.domElement);

    // =========================================================================
    // 1. VERTICAL DATA LINES
    // =========================================================================
    const lineCount = 100;
    const lines = [];
    const lineGeo = new THREE.BoxGeometry(0.5, 20, 0.5);
    const lineMat = new THREE.MeshBasicMaterial({ 
        color: 0xf97316, // Orange
        transparent: true, 
        opacity: 0.15 // Reduced from 0.4
    });

    for(let i=0; i<lineCount; i++) {
        const mesh = new THREE.Mesh(lineGeo, lineMat);
        mesh.position.set(
            (Math.random()-0.5) * 300,
            (Math.random()-0.5) * 200,
            (Math.random()-0.5) * 100
        );
        mesh.userData = {
            speed: 0.5 + Math.random() * 1.5
        };
        scene.add(mesh);
        lines.push(mesh);
    }

    // =========================================================================
    // 2. CONNECTED GRID (Floor)
    // =========================================================================
    const gridHelper = new THREE.GridHelper(400, 40, 0xf97316, 0x333333);
    gridHelper.position.y = -50;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.1; // Reduced from 0.2
    scene.add(gridHelper);

    // ANIMATION
    const clock = new THREE.Clock();
    let mouseX = 0, mouseY = 0;
    document.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    function animate() {
        requestAnimationFrame(animate);
        const time = clock.getElapsedTime();

        // Animate Lines (Rising)
        lines.forEach(l => {
            l.position.y += l.userData.speed;
            if(l.position.y > 100) l.position.y = -100;
        });

        // Rotate Grid
        gridHelper.rotation.y = time * 0.05;

        // Camera
        camera.position.x += (mouseX * 10 - camera.position.x) * 0.05;
        camera.position.y += (mouseY * 10 - camera.position.y) * 0.05;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
    }

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    animate();
}