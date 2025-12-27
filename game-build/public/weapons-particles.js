// ==================== 고품질 무기 파티클 효과 ====================

function createAdvancedMuzzleFlash(position, direction, config) {
    if (!config) return createMuzzleFlash(position, direction);
    
    const size = config.size || 0.3;
    const color = config.color || 0xffaa00;
    const duration = config.duration || 50;
    
    // 메인 플래시
    const flashGeometry = new THREE.SphereGeometry(size, 8, 8);
    const flashMaterial = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 1
    });
    const flash = new THREE.Mesh(flashGeometry, flashMaterial);
    flash.position.copy(position);
    scene.add(flash);
    
    // 글로우 효과
    const glowGeometry = new THREE.SphereGeometry(size * 1.5, 8, 8);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.5
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.position.copy(position);
    scene.add(glow);
    
    // 포인트 라이트
    const light = new THREE.PointLight(color, 3, 5);
    light.position.copy(position);
    scene.add(light);
    
    // 파티클 시스템
    const particleCount = 20;
    const particles = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];
    
    for (let i = 0; i < particleCount * 3; i += 3) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3 + 1;
        const dir = direction.clone();
        dir.x += Math.cos(angle) * 0.3;
        dir.y += Math.sin(angle) * 0.3;
        dir.z += (Math.random() - 0.5) * 0.3;
        dir.normalize();
        
        positions[i] = position.x;
        positions[i + 1] = position.y;
        positions[i + 2] = position.z;
        
        velocities.push(dir.multiplyScalar(speed));
    }
    
    particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const particleMaterial = new THREE.PointsMaterial({
        color: color,
        size: 0.1,
        transparent: true,
        opacity: 1
    });
    
    const particleSystem = new THREE.Points(particles, particleMaterial);
    scene.add(particleSystem);
    
    // 애니메이션
    let opacity = 1;
    let time = 0;
    const maxTime = duration;
    
    const animate = () => {
        time += 16;
        opacity = 1 - (time / maxTime);
        
        if (opacity > 0) {
            flashMaterial.opacity = opacity;
            glowMaterial.opacity = opacity * 0.5;
            light.intensity = opacity * 3;
            particleMaterial.opacity = opacity;
            
            // 파티클 이동
            const posArray = particles.attributes.position.array;
            velocities.forEach((vel, i) => {
                posArray[i * 3] += vel.x * 0.1;
                posArray[i * 3 + 1] += vel.y * 0.1;
                posArray[i * 3 + 2] += vel.z * 0.1;
            });
            particles.attributes.position.needsUpdate = true;
            
            requestAnimationFrame(animate);
        } else {
            scene.remove(flash);
            scene.remove(glow);
            scene.remove(light);
            scene.remove(particleSystem);
            flashGeometry.dispose();
            flashMaterial.dispose();
            glowGeometry.dispose();
            glowMaterial.dispose();
            particles.dispose();
            particleMaterial.dispose();
        }
    };
    
    animate();
}

// 총알 궤적 효과 (개선됨)
function createBulletTracer(start, direction, color = 0xffff00, length = 5) {
    const end = new THREE.Vector3(
        start.x + direction.x * length,
        start.y + direction.y * length,
        start.z + direction.z * length
    );
    
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array([
        start.x, start.y, start.z,
        end.x, end.y, end.z
    ]);
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    // 그라데이션 색상
    const colors = new Float32Array([
        1, 1, 0,  // 시작: 노란색
        1, 0, 0   // 끝: 빨간색
    ]);
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    const material = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        linewidth: 3
    });
    
    const line = new THREE.Line(geometry, material);
    scene.add(line);
    
    // 글로우 효과를 위한 추가 선
    const glowGeometry = new THREE.BufferGeometry();
    glowGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const glowMaterial = new THREE.LineBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.3,
        linewidth: 5
    });
    const glowLine = new THREE.Line(glowGeometry, glowMaterial);
    scene.add(glowLine);
    
    // 페이드 아웃 애니메이션
    let opacity = 0.9;
    let life = 1;
    const fade = () => {
        life -= 0.05;
        opacity = life * 0.9;
        
        if (opacity > 0) {
            material.opacity = opacity;
            glowMaterial.opacity = opacity * 0.3;
            requestAnimationFrame(fade);
        } else {
            scene.remove(line);
            scene.remove(glowLine);
            geometry.dispose();
            glowGeometry.dispose();
            material.dispose();
            glowMaterial.dispose();
        }
    };
    
    fade();
}

// 총알 탄피 배출 효과 (기본 버전, weapon-reload-animations.js의 상세 버전 사용)
function createShellEjectBasic(position, direction) {
    const shellGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.08, 8);
    const shellMaterial = new THREE.MeshStandardMaterial({
        color: 0xffaa00,
        metalness: 0.9,
        roughness: 0.1
    });
    const shell = new THREE.Mesh(shellGeometry, shellMaterial);
    shell.position.copy(position);
    
    // 무작위 방향으로 배출
    const ejectDirection = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        Math.random() * 2 + 0.5,
        (Math.random() - 0.5) * 2
    ).normalize();
    
    const velocity = ejectDirection.multiplyScalar(3);
    const rotation = new THREE.Vector3(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
    );
    const rotationSpeed = new THREE.Vector3(
        Math.random() * 0.5,
        Math.random() * 0.5,
        Math.random() * 0.5
    );
    
    scene.add(shell);
    
    let life = 1;
    const update = () => {
        life -= 0.02;
        if (life > 0) {
            shell.position.add(velocity.clone().multiplyScalar(0.1));
            shell.rotation.x += rotationSpeed.x;
            shell.rotation.y += rotationSpeed.y;
            shell.rotation.z += rotationSpeed.z;
            velocity.multiplyScalar(0.98);
            velocity.y -= 0.3; // 중력
            
            shellMaterial.opacity = life;
            requestAnimationFrame(update);
        } else {
            scene.remove(shell);
            shellGeometry.dispose();
            shellMaterial.dispose();
        }
    };
    
    update();
}

// 화약 연기 효과
function createGunSmoke(position) {
    for (let i = 0; i < 15; i++) {
        const smokeGeometry = new THREE.SphereGeometry(0.05, 4, 4);
        const smokeMaterial = new THREE.MeshBasicMaterial({
            color: 0x666666,
            transparent: true,
            opacity: 0.6
        });
        const smoke = new THREE.Mesh(smokeGeometry, smokeMaterial);
        smoke.position.copy(position);
        smoke.position.x += (Math.random() - 0.5) * 0.2;
        smoke.position.y += (Math.random() - 0.5) * 0.2;
        smoke.position.z += (Math.random() - 0.5) * 0.2;
        
        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 0.5,
            Math.random() * 0.3 + 0.2,
            (Math.random() - 0.5) * 0.5
        );
        
        scene.add(smoke);
        
        let life = 1;
        const update = () => {
            life -= 0.015;
            if (life > 0) {
                smoke.position.add(velocity.clone().multiplyScalar(0.05));
                velocity.multiplyScalar(0.98);
                smokeMaterial.opacity = life * 0.6;
                smoke.scale.multiplyScalar(1.02);
                requestAnimationFrame(update);
            } else {
                scene.remove(smoke);
                smokeGeometry.dispose();
                smokeMaterial.dispose();
            }
        };
        
        update();
    }
}

window.createAdvancedMuzzleFlash = createAdvancedMuzzleFlash;
window.createBulletTracer = createBulletTracer;
window.createShellEjectBasic = createShellEjectBasic;
window.createGunSmoke = createGunSmoke;

