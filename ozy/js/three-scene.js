class ThreeScene {
    constructor() {
        this.container = document.getElementById('three-container');
        if (!this.container || window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.innerWidth < 768) {
            return; // Disable on mobile or reduced motion
        }
        
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        
        this.mouse = new THREE.Vector2();
        this.target = new THREE.Vector2();
        this.windowHalf = new THREE.Vector2(window.innerWidth / 2, window.innerHeight / 2);
        
        this.init();
    }

    init() {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Perf optimization
        this.container.appendChild(this.renderer.domElement);

        this.createCore();
        
        this.camera.position.z = 30;

        window.addEventListener('resize', () => this.onWindowResize(), false);
        document.addEventListener('mousemove', (e) => this.onMouseMove(e), false);

        this.animate();
    }

    createCore() {
        const geometry = new THREE.IcosahedronGeometry(10, 2);
        const material = new THREE.MeshBasicMaterial({ 
            color: 0x0066ff, 
            wireframe: true,
            transparent: true,
            opacity: 0.15
        });
        
        this.core = new THREE.Mesh(geometry, material);
        this.scene.add(this.core);

        // Add smaller inner core
        const innerGeometry = new THREE.IcosahedronGeometry(6, 1);
        const innerMaterial = new THREE.MeshBasicMaterial({ 
            color: 0x00a8ff, 
            wireframe: true,
            transparent: true,
            opacity: 0.3
        });
        
        this.innerCore = new THREE.Mesh(innerGeometry, innerMaterial);
        this.scene.add(this.innerCore);

        // Particles sphere
        const particlesGeom = new THREE.BufferGeometry();
        const particlesCount = 300;
        const posArray = new Float32Array(particlesCount * 3);

        for(let i=0; i<particlesCount*3; i++) {
            posArray[i] = (Math.random() - 0.5) * 40;
        }

        particlesGeom.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        const particlesMaterial = new THREE.PointsMaterial({
            size: 0.1,
            color: 0x00a8ff,
            transparent: true,
            opacity: 0.8
        });

        this.particles = new THREE.Points(particlesGeom, particlesMaterial);
        this.scene.add(this.particles);
    }

    onMouseMove(event) {
        this.mouse.x = (event.clientX - this.windowHalf.x);
        this.mouse.y = (event.clientY - this.windowHalf.y);
    }

    onWindowResize() {
        this.windowHalf.set(window.innerWidth / 2, window.innerHeight / 2);
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        this.target.x = (1 - this.mouse.x) * 0.001;
        this.target.y = (1 - this.mouse.y) * 0.001;

        this.core.rotation.x += 0.002;
        this.core.rotation.y += 0.003;
        
        this.innerCore.rotation.x -= 0.005;
        this.innerCore.rotation.y += 0.004;

        this.particles.rotation.y -= 0.001;

        // Subtle mouse interaction
        this.core.rotation.x += 0.05 * (this.target.y - this.core.rotation.x);
        this.core.rotation.y += 0.05 * (this.target.x - this.core.rotation.y);

        this.renderer.render(this.scene, this.camera);
    }
}
