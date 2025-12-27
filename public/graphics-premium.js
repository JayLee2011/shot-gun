// ==================== 프리미엄 그래픽 시스템 (6배 고품질) ====================
// 고급 셰이딩, 재질, 조명, 파티클

class PremiumGraphics {
    constructor(scene) {
        this.scene = scene;
        this.lights = [];
        this.particleSystems = [];
        
        this.init();
    }
    
    init() {
        this.setupAdvancedLighting();
        this.createSkybox();
        this.setupAtmosphere();
        console.log('프리미엄 그래픽 시스템 초기화 완료');
    }
    
    // 고급 조명 설정
    setupAdvancedLighting() {
        // 기존 조명 제거
        this.scene.children.forEach(child => {
            if (child.isLight) {
                this.scene.remove(child);
            }
        });
        
        // 환경광 (부드러운 전역 조명)
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);
        this.lights.push(ambientLight);
        
        // 주 방향광 (태양)
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
        directionalLight.position.set(50, 100, 50);
        directionalLight.castShadow = true;
        
        // 고품질 그림자
        directionalLight.shadow.mapSize.width = 4096;
        directionalLight.shadow.mapSize.height = 4096;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 500;
        directionalLight.shadow.camera.left = -200;
        directionalLight.shadow.camera.right = 200;
        directionalLight.shadow.camera.top = 200;
        directionalLight.shadow.camera.bottom = -200;
        directionalLight.shadow.bias = -0.0001;
        directionalLight.shadow.normalBias = 0.02;
        directionalLight.shadow.radius = 8; // PCF 그림자 블러
        
        this.scene.add(directionalLight);
        this.lights.push(directionalLight);
        
        // 보조 방향광 (fill light)
        const fillLight = new THREE.DirectionalLight(0x87ceeb, 0.3);
        fillLight.position.set(-50, 50, -50);
        this.scene.add(fillLight);
        this.lights.push(fillLight);
        
        // 반구형 조명 (환경 반사)
        const hemisphereLight = new THREE.HemisphereLight(
            0x87ceeb, // 하늘색
            0x362d1d, // 지면색
            0.5
        );
        this.scene.add(hemisphereLight);
        this.lights.push(hemisphereLight);
        
        // 포인트 라이트 여러 개 (동적 조명)
        for (let i = 0; i < 3; i++) {
            const pointLight = new THREE.PointLight(
                0xffaa00,
                1.5,
                50,
                2
            );
            pointLight.position.set(
                (Math.random() - 0.5) * 100,
                10 + Math.random() * 20,
                (Math.random() - 0.5) * 100
            );
            pointLight.castShadow = true;
            pointLight.shadow.mapSize.width = 1024;
            pointLight.shadow.mapSize.height = 1024;
            this.scene.add(pointLight);
            this.lights.push(pointLight);
        }
    }
    
    // 고퀄리티 스카이박스 생성 - 선명한 하늘색
    createSkybox() {
        const skyGeometry = new THREE.SphereGeometry(600, 64, 64); // 더 큰 반경과 고해상도
        
        // 향상된 그라데이션 스카이 재질
        const skyMaterial = new THREE.ShaderMaterial({
            uniforms: {
                topColor: { value: new THREE.Color(0x87CEEB) },    // 밝은 하늘색
                bottomColor: { value: new THREE.Color(0xE0F6FF) }, // 더 밝은 하늘색
                horizonColor: { value: new THREE.Color(0xADD8E6) }, // 지평선 색
                offset: { value: 10 },
                exponent: { value: 0.5 }
            },
            vertexShader: `
                varying vec3 vWorldPosition;
                void main() {
                    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
                    vWorldPosition = worldPosition.xyz;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 topColor;
                uniform vec3 bottomColor;
                uniform vec3 horizonColor;
                uniform float offset;
                uniform float exponent;
                varying vec3 vWorldPosition;
                
                void main() {
                    float h = normalize(vWorldPosition + offset).y;
                    vec3 color;
                    if (h > 0.0) {
                        color = mix(horizonColor, topColor, pow(h, exponent));
                    } else {
                        color = mix(horizonColor, bottomColor, pow(-h, exponent));
                    }
                    gl_FragColor = vec4(color, 1.0);
                }
            `,
            side: THREE.BackSide
        });
        
        const sky = new THREE.Mesh(skyGeometry, skyMaterial);
        this.scene.add(sky);
    }
    
    // 대기 효과 설정
    setupAtmosphere() {
        // 안개 효과
        this.scene.fog = new THREE.FogExp2(0x87ceeb, 0.0008);
        
        // 볼륨 조명 효과 (선택적)
    }
    
    // 고급 재질 생성
    createPremiumMaterial(type, options = {}) {
        switch(type) {
            case 'metal':
                return new THREE.MeshStandardMaterial({
                    color: options.color || 0x888888,
                    metalness: options.metalness || 0.9,
                    roughness: options.roughness || 0.1,
                    envMapIntensity: options.envMapIntensity || 1.5,
                    emissive: options.emissive || 0x000000,
                    emissiveIntensity: options.emissiveIntensity || 0
                });
                
            case 'wood':
                return new THREE.MeshStandardMaterial({
                    color: options.color || 0x8b4513,
                    metalness: options.metalness || 0.1,
                    roughness: options.roughness || 0.8,
                    bumpScale: options.bumpScale || 0.1
                });
                
            case 'plastic':
                return new THREE.MeshStandardMaterial({
                    color: options.color || 0xffffff,
                    metalness: options.metalness || 0.1,
                    roughness: options.roughness || 0.4,
                    emissive: options.emissive || 0x000000,
                    emissiveIntensity: options.emissiveIntensity || 0
                });
                
            case 'glass':
                return new THREE.MeshPhysicalMaterial({
                    color: options.color || 0xffffff,
                    metalness: 0.0,
                    roughness: 0.0,
                    transmission: 0.9,
                    thickness: 1.0,
                    ior: 1.5,
                    clearcoat: 1.0,
                    clearcoatRoughness: 0.1
                });
                
            case 'emissive':
                return new THREE.MeshStandardMaterial({
                    color: options.color || 0xffffff,
                    emissive: options.emissive || options.color || 0xffffff,
                    emissiveIntensity: options.emissiveIntensity || 1.0,
                    metalness: 0.0,
                    roughness: 1.0
                });
                
            default:
                return new THREE.MeshStandardMaterial({
                    color: options.color || 0xffffff,
                    metalness: options.metalness || 0.5,
                    roughness: options.roughness || 0.5
                });
        }
    }
    
    // 고급 파티클 시스템
    createAdvancedParticleSystem(count, options = {}) {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const velocities = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const sizes = new Float32Array(count);
        const lifetimes = new Float32Array(count);
        
        const color = options.color || new THREE.Color(0xffffff);
        
        for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            
            // 위치
            positions[i3] = (Math.random() - 0.5) * 10;
            positions[i3 + 1] = Math.random() * 10;
            positions[i3 + 2] = (Math.random() - 0.5) * 10;
            
            // 속도
            velocities[i3] = (Math.random() - 0.5) * 2;
            velocities[i3 + 1] = Math.random() * 3 + 1;
            velocities[i3 + 2] = (Math.random() - 0.5) * 2;
            
            // 색상
            colors[i3] = color.r + (Math.random() - 0.5) * 0.2;
            colors[i3 + 1] = color.g + (Math.random() - 0.5) * 0.2;
            colors[i3 + 2] = color.b + (Math.random() - 0.5) * 0.2;
            
            // 크기
            sizes[i] = Math.random() * 0.5 + 0.1;
            
            // 수명
            lifetimes[i] = Math.random();
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                pixelRatio: { value: window.devicePixelRatio }
            },
            vertexShader: `
                attribute float size;
                attribute vec3 color;
                varying vec3 vColor;
                
                void main() {
                    vColor = color;
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    gl_PointSize = size * (300.0 / -mvPosition.z) * pixelRatio;
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                varying vec3 vColor;
                
                void main() {
                    float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
                    float alpha = 1.0 - smoothstep(0.0, 0.5, distanceToCenter);
                    gl_FragColor = vec4(vColor, alpha);
                }
            `,
            transparent: true,
            vertexColors: true,
            blending: THREE.AdditiveBlending
        });
        
        const particles = new THREE.Points(geometry, material);
        particles.userData.velocities = velocities;
        particles.userData.lifetimes = lifetimes;
        particles.userData.maxLifetime = options.maxLifetime || 5.0;
        
        this.scene.add(particles);
        this.particleSystems.push(particles);
        
        return particles;
    }
    
    // 파티클 업데이트
    updateParticles(deltaTime) {
        this.particleSystems.forEach(particles => {
            const positions = particles.geometry.attributes.position.array;
            const velocities = particles.userData.velocities;
            const lifetimes = particles.userData.lifetimes;
            const maxLifetime = particles.userData.maxLifetime;
            
            particles.material.uniforms.time.value += deltaTime;
            
            for (let i = 0; i < positions.length; i += 3) {
                lifetimes[i / 3] += deltaTime;
                
                if (lifetimes[i / 3] > maxLifetime) {
                    // 재생성
                    positions[i] = (Math.random() - 0.5) * 10;
                    positions[i + 1] = 0;
                    positions[i + 2] = (Math.random() - 0.5) * 10;
                    lifetimes[i / 3] = 0;
                } else {
                    // 이동
                    positions[i] += velocities[i] * deltaTime;
                    positions[i + 1] += velocities[i + 1] * deltaTime;
                    positions[i + 2] += velocities[i + 2] * deltaTime;
                    
                    // 중력
                    velocities[i + 1] -= 9.8 * deltaTime;
                    
                    // 공기 저항
                    velocities[i] *= 0.98;
                    velocities[i + 1] *= 0.98;
                    velocities[i + 2] *= 0.98;
                }
            }
            
            particles.geometry.attributes.position.needsUpdate = true;
        });
    }
}

window.PremiumGraphics = PremiumGraphics;


