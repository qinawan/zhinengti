// Three.js Setup for Study Page (Knowledge Galaxy)
const canvasContainer = document.getElementById('canvas-container');

if (canvasContainer) {
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050505, 0.002);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
    camera.position.z = 60;
    camera.position.y = 20;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    canvasContainer.appendChild(renderer.domElement);

    // =========================================================================
    // 1. SPIRAL GALAXY PARTICLES
    // =========================================================================
    const particleCount = 3000;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    
    for(let i=0; i<particleCount; i++) {
        // Spiral Math
        const angle = Math.random() * Math.PI * 8; // Multiple turns
        const radius = 10 + Math.random() * 80;
        const spiralOffset = angle * 0.5;
        
        const x = Math.cos(angle + spiralOffset) * radius;
        const z = Math.sin(angle + spiralOffset) * radius;
        const y = (Math.random() - 0.5) * 15; // Thickness
        
        pos[i*3] = x;
        pos[i*3+1] = y;
        pos[i*3+2] = z;
        
        // Colors: Pink/Purple/White (Darker Mix)
        const mix = Math.random();
        if(mix > 0.6) {
            colors[i*3] = 0.8; colors[i*3+1] = 0.2; colors[i*3+2] = 0.5; // Darker Pink
        } else if (mix > 0.3) {
            colors[i*3] = 0.5; colors[i*3+1] = 0.1; colors[i*3+2] = 0.8; // Darker Purple
        } else {
            colors[i*3] = 0.7; colors[i*3+1] = 0.7; colors[i*3+2] = 0.7; // Dim White
        }
    }
    
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    const mat = new THREE.PointsMaterial({
        size: 0.8,
        vertexColors: true,
        transparent: true,
        opacity: 0.4, // Reduced from 0.8
        blending: THREE.AdditiveBlending
    });
    
    const galaxy = new THREE.Points(geo, mat);
    scene.add(galaxy);

    // =========================================================================
    // 2. FLOATING BOOKS (Abstract Planes)
    // =========================================================================
    const bookGeo = new THREE.BoxGeometry(3, 0.5, 4);
    // Reduced opacity for books
    const bookMat = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.05 });
    const books = [];
    
    for(let i=0; i<20; i++) {
        const book = new THREE.Mesh(bookGeo, bookMat);
        book.position.set(
            (Math.random()-0.5) * 100,
            10 + Math.random() * 40,
            (Math.random()-0.5) * 100
        );
        book.rotation.set(Math.random(), Math.random(), Math.random());
        scene.add(book);
        books.push(book);
    }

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

        // Rotate Galaxy
        galaxy.rotation.y = time * 0.1;
        
        // Float Books
        books.forEach((b, i) => {
            b.position.y += Math.sin(time + i) * 0.02;
            b.rotation.x += 0.01;
            b.rotation.y += 0.01;
        });

        // Camera
        camera.position.x += (mouseX * 5 - camera.position.x) * 0.05;
        camera.position.y += (20 + mouseY * 5 - camera.position.y) * 0.05;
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