// Three.js Setup for Social Page (Pulsing Heart/Sphere)
const canvasContainer = document.getElementById('canvas-container');

if (canvasContainer) {
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050505, 0.002);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
    camera.position.z = 80;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    canvasContainer.appendChild(renderer.domElement);

    // =========================================================================
    // 1. ORGANIC CONNECTION SPHERE
    // =========================================================================
    const particleCount = 1000;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(particleCount * 3);
    const initialPos = new Float32Array(particleCount * 3);
    
    for(let i=0; i<particleCount; i++) {
        const phi = Math.acos(-1 + (2 * i) / particleCount);
        const theta = Math.sqrt(particleCount * Math.PI) * phi;
        const r = 40;
        
        const x = r * Math.cos(theta) * Math.sin(phi);
        const y = r * Math.sin(theta) * Math.sin(phi);
        const z = r * Math.cos(phi);
        
        pos[i*3] = x; pos[i*3+1] = y; pos[i*3+2] = z;
        initialPos[i*3] = x; initialPos[i*3+1] = y; initialPos[i*3+2] = z;
    }
    
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
        color: 0xef4444, // Red-500
        size: 1.5,
        transparent: true,
        opacity: 0.4, // Reduced from 0.8
        blending: THREE.AdditiveBlending
    });
    
    const sphere = new THREE.Points(geo, mat);
    scene.add(sphere);

    // =========================================================================
    // 2. CONNECTING LINES
    // =========================================================================
    // We will draw lines between random points on the sphere surface dynamically
    // Actually, let's use a static LineSegments for performance but rotate it
    const lineGeo = new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(38, 2));
    const lineMat = new THREE.LineBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.05 }); // Reduced from 0.1
    const wireframe = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(wireframe);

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

        // Heartbeat Pulse
        const scale = 1 + Math.sin(time * 3) * 0.05;
        sphere.scale.set(scale, scale, scale);
        wireframe.scale.set(scale, scale, scale);
        
        sphere.rotation.y = time * 0.1;
        wireframe.rotation.y = time * 0.1;
        wireframe.rotation.z = time * 0.05;

        // Particle Noise
        const positions = sphere.geometry.attributes.position.array;
        for(let i=0; i<particleCount; i++) {
            const ix = i*3;
            positions[ix] = initialPos[ix] + Math.sin(time + initialPos[ix]) * 2;
            positions[ix+1] = initialPos[ix+1] + Math.cos(time + initialPos[ix+1]) * 2;
            positions[ix+2] = initialPos[ix+2] + Math.sin(time + initialPos[ix+2]) * 2;
        }
        sphere.geometry.attributes.position.needsUpdate = true;

        // Camera
        camera.position.x += (mouseX * 5 - camera.position.x) * 0.05;
        camera.position.y += (mouseY * 5 - camera.position.y) * 0.05;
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