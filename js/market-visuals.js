// Three.js Setup for Market Page (Digital Vault / Gold Flow)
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
    // 1. FLOATING GOLDEN RINGS (Torus)
    // =========================================================================
    const rings = [];
    const ringCount = 15;
    
    // Gold Material
    const goldMat = new THREE.MeshBasicMaterial({ 
        color: 0xffd700, // Gold
        wireframe: true,
        transparent: true,
        opacity: 0.15 // Reduced from 0.3
    });

    for(let i=0; i<ringCount; i++) {
        // ... (geometry creation) ...
        const radius = 5 + Math.random() * 10;
        const tube = 0.5 + Math.random() * 2;
        const geo = new THREE.TorusGeometry(radius, tube, 16, 50);
        const mesh = new THREE.Mesh(geo, goldMat);
        
        mesh.position.set(
            (Math.random()-0.5) * 200,
            (Math.random()-0.5) * 150,
            (Math.random()-0.5) * 100 - 50
        );
        
        mesh.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, 0);
        
        mesh.userData = {
            rotX: (Math.random()-0.5) * 0.02,
            rotY: (Math.random()-0.5) * 0.02,
            floatSpeed: 0.02 + Math.random() * 0.05
        };
        
        scene.add(mesh);
        rings.push(mesh);
    }

    // =========================================================================
    // 2. DATA STREAM PARTICLES (Yellow)
    // =========================================================================
    const pCount = 500;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    const pSpeed = new Float32Array(pCount);
    
    for(let i=0; i<pCount; i++) {
        pPos[i*3] = (Math.random()-0.5) * 300;
        pPos[i*3+1] = (Math.random()-0.5) * 200;
        pPos[i*3+2] = (Math.random()-0.5) * 100;
        pSpeed[i] = 0.2 + Math.random() * 0.5;
    }
    
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
        color: 0xfacc15, // Yellow-400
        size: 1.5,
        transparent: true,
        opacity: 0.3, // Reduced from 0.6
        blending: THREE.AdditiveBlending
    });
    
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // =========================================================================
    // ANIMATION
    // =========================================================================
    const clock = new THREE.Clock();
    let mouseX = 0, mouseY = 0;
    
    document.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    function animate() {
        requestAnimationFrame(animate);
        const time = clock.getElapsedTime();

        // Animate Rings
        rings.forEach((ring, i) => {
            ring.rotation.x += ring.userData.rotX;
            ring.rotation.y += ring.userData.rotY;
            ring.position.y += Math.sin(time * ring.userData.floatSpeed + i) * 0.05;
        });

        // Animate Particles (Flow)
        const positions = particles.geometry.attributes.position.array;
        for(let i=0; i<pCount; i++) {
            positions[i*3] -= pSpeed[i]; // Move Left
            if(positions[i*3] < -150) positions[i*3] = 150; // Loop
        }
        particles.geometry.attributes.position.needsUpdate = true;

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