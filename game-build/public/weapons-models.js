// ==================== 고품질 무기 모델 및 애니메이션 시스템 ====================

const weaponModels = {};
const weaponAnimations = {};
let currentWeaponModel = null;
let weaponGroup = null;

// ==================== 무기 모델 생성 ====================
function createWeaponModel(weaponId, weaponData) {
    if (weaponModels[weaponId]) {
        return weaponModels[weaponId].clone();
    }
    
    // 디테일한 모델이 있으면 사용
    if (typeof createDetailedWeaponModel === 'function') {
        const detailedModel = createDetailedWeaponModel(weaponId, weaponData);
        if (detailedModel) {
            weaponModels[weaponId] = detailedModel;
            return detailedModel.clone();
        }
    }
    
    const group = new THREE.Group();
    group.name = `weapon_${weaponId}`;
    
    const modelConfig = weaponData.model || { type: 'default', scale: 1.0 };
    const scale = modelConfig.scale || 1.0;
    
    // 기본 재질
    const baseMaterial = new THREE.MeshStandardMaterial({
        color: 0x333333,
        metalness: 0.8,
        roughness: 0.2,
        envMapIntensity: 1.0
    });
    
    const darkMetal = new THREE.MeshStandardMaterial({
        color: 0x1a1a1a,
        metalness: 0.9,
        roughness: 0.1
    });
    
    const lightMetal = new THREE.MeshStandardMaterial({
        color: 0x888888,
        metalness: 0.7,
        roughness: 0.3
    });
    
    const woodMaterial = new THREE.MeshStandardMaterial({
        color: 0x8b4513,
        roughness: 0.8,
        metalness: 0.1
    });
    
    // 골드 재질
    const goldMaterial = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        metalness: 1.0,
        roughness: 0.1,
        emissive: 0x332200,
        emissiveIntensity: 0.3
    });
    
    switch(weaponId) {
        // ==================== AK-47 ====================
        case 'AK47':
        case 'ak47': {
            // 총몸
            const body = new THREE.BoxGeometry(0.35 * scale, 0.12 * scale, 1.3 * scale);
            const bodyMesh = new THREE.Mesh(body, darkMetal);
            group.add(bodyMesh);
            
            // 총열
            const barrel = new THREE.CylinderGeometry(0.025 * scale, 0.025 * scale, 0.9 * scale, 16);
            const barrelMesh = new THREE.Mesh(barrel, darkMetal);
            barrelMesh.position.set(0, 0, 0.65);
            group.add(barrelMesh);
            
            // 개머리판 (나무)
            const stock = new THREE.BoxGeometry(0.25 * scale, 0.15 * scale, 0.4 * scale);
            const stockMesh = new THREE.Mesh(stock, woodMaterial);
            stockMesh.position.set(0, 0, -0.55);
            group.add(stockMesh);
            
            // 손잡이 (나무)
            const grip = new THREE.BoxGeometry(0.12 * scale, 0.4 * scale, 0.12 * scale);
            const gripMesh = new THREE.Mesh(grip, woodMaterial);
            gripMesh.position.set(0.18, -0.15, -0.2);
            group.add(gripMesh);
            
            // 탄창
            const magazine = new THREE.BoxGeometry(0.15 * scale, 0.3 * scale, 0.1 * scale);
            const magMesh = new THREE.Mesh(magazine, darkMetal);
            magMesh.position.set(0, -0.25, -0.15);
            group.add(magMesh);
            
            // 가늠쇠
            const frontSight = new THREE.BoxGeometry(0.05 * scale, 0.15 * scale, 0.05 * scale);
            const frontSightMesh = new THREE.Mesh(frontSight, lightMetal);
            frontSightMesh.position.set(0, 0.12, 0.8);
            group.add(frontSightMesh);
            
            break;
        }
        
        // ==================== M416 ====================
        case 'M416':
        case 'm416': {
            // 총몸
            const body = new THREE.BoxGeometry(0.32 * scale, 0.1 * scale, 1.25 * scale);
            const bodyMesh = new THREE.Mesh(body, baseMaterial);
            group.add(bodyMesh);
            
            // 총열
            const barrel = new THREE.CylinderGeometry(0.022 * scale, 0.022 * scale, 0.85 * scale, 16);
            const barrelMesh = new THREE.Mesh(barrel, baseMaterial);
            barrelMesh.position.set(0, 0, 0.6);
            group.add(barrelMesh);
            
            // 개머리판
            const stock = new THREE.BoxGeometry(0.2 * scale, 0.12 * scale, 0.35 * scale);
            const stockMesh = new THREE.Mesh(stock, baseMaterial);
            stockMesh.position.set(0, 0, -0.5);
            group.add(stockMesh);
            
            // 손잡이
            const grip = new THREE.BoxGeometry(0.1 * scale, 0.35 * scale, 0.1 * scale);
            const gripMesh = new THREE.Mesh(grip, baseMaterial);
            gripMesh.position.set(0.15, -0.12, -0.15);
            group.add(gripMesh);
            
            // 탄창
            const magazine = new THREE.BoxGeometry(0.14 * scale, 0.28 * scale, 0.08 * scale);
            const magMesh = new THREE.Mesh(magazine, baseMaterial);
            magMesh.position.set(0, -0.22, -0.12);
            group.add(magMesh);
            
            // 상단 레일
            const rail = new THREE.BoxGeometry(0.28 * scale, 0.06 * scale, 0.8 * scale);
            const railMesh = new THREE.Mesh(rail, darkMetal);
            railMesh.position.set(0, 0.08, 0);
            group.add(railMesh);
            
            break;
        }
        
        // ==================== 더블 배럴 샷건 ====================
        case 'DOUBLE_BARREL_SHOTGUN':
        case 'double_barrel_shotgun': {
            // 총몸
            const body = new THREE.BoxGeometry(0.28 * scale, 0.15 * scale, 1.1 * scale);
            const bodyMesh = new THREE.Mesh(body, baseMaterial);
            group.add(bodyMesh);
            
            // 이중 총열
            const barrel1 = new THREE.CylinderGeometry(0.03 * scale, 0.04 * scale, 0.75 * scale, 16);
            const barrel1Mesh = new THREE.Mesh(barrel1, darkMetal);
            barrel1Mesh.position.set(-0.04, 0, 0.65);
            group.add(barrel1Mesh);
            
            const barrel2 = new THREE.CylinderGeometry(0.03 * scale, 0.04 * scale, 0.75 * scale, 16);
            const barrel2Mesh = new THREE.Mesh(barrel2, darkMetal);
            barrel2Mesh.position.set(0.04, 0, 0.65);
            group.add(barrel2Mesh);
            
            // 개머리판 (나무)
            const stock = new THREE.BoxGeometry(0.22 * scale, 0.2 * scale, 0.5 * scale);
            const stockMesh = new THREE.Mesh(stock, woodMaterial);
            stockMesh.position.set(0, 0, -0.4);
            group.add(stockMesh);
            
            // 손잡이 (나무)
            const grip = new THREE.BoxGeometry(0.1 * scale, 0.4 * scale, 0.1 * scale);
            const gripMesh = new THREE.Mesh(grip, woodMaterial);
            gripMesh.position.set(0.18, -0.15, -0.1);
            group.add(gripMesh);
            
            // 절단 장치
            const break = new THREE.BoxGeometry(0.12 * scale, 0.08 * scale, 0.3 * scale);
            const breakMesh = new THREE.Mesh(break, lightMetal);
            breakMesh.position.set(0, 0.1, 0);
            breakMesh.rotation.x = Math.PI / 6;
            group.add(breakMesh);
            
            break;
        }
        
        // ==================== 리볼버 ====================
        case 'REVOLVER':
        case 'revolver': {
            // 총몸
            const body = new THREE.BoxGeometry(0.18 * scale, 0.12 * scale, 0.5 * scale);
            const bodyMesh = new THREE.Mesh(body, darkMetal);
            group.add(bodyMesh);
            
            // 총열
            const barrel = new THREE.CylinderGeometry(0.02 * scale, 0.02 * scale, 0.4 * scale, 16);
            const barrelMesh = new THREE.Mesh(barrel, darkMetal);
            barrelMesh.position.set(0, 0, 0.5);
            group.add(barrelMesh);
            
            // 실린더
            const cylinder = new THREE.CylinderGeometry(0.05 * scale, 0.05 * scale, 0.15 * scale, 6);
            const cylinderMesh = new THREE.Mesh(cylinder, darkMetal);
            cylinderMesh.position.set(0, 0, -0.15);
            cylinderMesh.rotation.z = Math.PI / 2;
            cylinderMesh.name = 'cylinder';
            cylinderMesh.userData.isCylinder = true;
            group.add(cylinderMesh);
            
            // 실린더 구멍들
            for (let i = 0; i < 6; i++) {
                const angle = (i / 6) * Math.PI * 2;
                const hole = new THREE.CylinderGeometry(0.02 * scale, 0.02 * scale, 0.16 * scale, 8);
                const holeMesh = new THREE.Mesh(hole, new THREE.MeshStandardMaterial({ color: 0x000000 }));
                holeMesh.position.set(
                    Math.cos(angle) * 0.05,
                    Math.sin(angle) * 0.05,
                    -0.15
                );
                holeMesh.rotation.z = Math.PI / 2;
                group.add(holeMesh);
            }
            
            // 손잡이
            const grip = new THREE.BoxGeometry(0.08 * scale, 0.3 * scale, 0.08 * scale);
            const gripMesh = new THREE.Mesh(grip, woodMaterial);
            gripMesh.position.set(0, -0.25, -0.2);
            group.add(gripMesh);
            
            break;
        }
        
        // ==================== 데저트 이글 ====================
        case 'DESERT_EAGLE':
        case 'desert_eagle': {
            // 총몸
            const body = new THREE.BoxGeometry(0.22 * scale, 0.14 * scale, 0.7 * scale);
            const bodyMesh = new THREE.Mesh(body, baseMaterial);
            group.add(bodyMesh);
            
            // 총열
            const barrel = new THREE.CylinderGeometry(0.025 * scale, 0.025 * scale, 0.5 * scale, 16);
            const barrelMesh = new THREE.Mesh(barrel, baseMaterial);
            barrelMesh.position.set(0, 0, 0.6);
            group.add(barrelMesh);
            
            // 탄창
            const magazine = new THREE.BoxGeometry(0.12 * scale, 0.25 * scale, 0.06 * scale);
            const magMesh = new THREE.Mesh(magazine, baseMaterial);
            magMesh.position.set(0, -0.2, -0.1);
            group.add(magMesh);
            
            // 손잡이
            const grip = new THREE.BoxGeometry(0.1 * scale, 0.32 * scale, 0.1 * scale);
            const gripMesh = new THREE.Mesh(grip, new THREE.MeshStandardMaterial({ color: 0x2a2a2a }));
            gripMesh.position.set(0, -0.28, -0.15);
            group.add(gripMesh);
            
            // 가늠쇠
            const rearSight = new THREE.BoxGeometry(0.15 * scale, 0.04 * scale, 0.05 * scale);
            const rearSightMesh = new THREE.Mesh(rearSight, baseMaterial);
            rearSightMesh.position.set(0, 0.1, 0.2);
            group.add(rearSightMesh);
            
            const frontSight = new THREE.BoxGeometry(0.05 * scale, 0.12 * scale, 0.05 * scale);
            const frontSightMesh = new THREE.Mesh(frontSight, baseMaterial);
            frontSightMesh.position.set(0, 0.1, 0.7);
            group.add(frontSightMesh);
            
            break;
        }
        
        // ==================== 골드 데저트 이글 ====================
        case 'DEAGLE_GOLD':
        case 'deagle_gold': {
            // 데저트 이글과 동일하지만 골드 재질
            const body = new THREE.BoxGeometry(0.22 * scale, 0.14 * scale, 0.7 * scale);
            const bodyMesh = new THREE.Mesh(body, goldMaterial);
            group.add(bodyMesh);
            
            const barrel = new THREE.CylinderGeometry(0.025 * scale, 0.025 * scale, 0.5 * scale, 16);
            const barrelMesh = new THREE.Mesh(barrel, goldMaterial);
            barrelMesh.position.set(0, 0, 0.6);
            group.add(barrelMesh);
            
            // 이펙트 파티클 추가
            const particles = new THREE.Points(
                new THREE.BufferGeometry(),
                new THREE.PointsMaterial({
                    color: 0xffd700,
                    size: 0.1,
                    transparent: true,
                    opacity: 0.6
                })
            );
            group.add(particles);
            
            break;
        }
        
        // ==================== 발리송 (발로란트 나이프) ====================
        case 'VALORANT_KNIFE':
        case 'valorant_knife': {
            // 칼날 (다이아몬드 모양)
            const bladePoints = [
                new THREE.Vector3(0, 0, 0),
                new THREE.Vector3(0.15, 0, 0.4),
                new THREE.Vector3(0.1, 0, 0.5),
                new THREE.Vector3(-0.1, 0, 0.5),
                new THREE.Vector3(-0.15, 0, 0.4)
            ];
            const bladeShape = new THREE.Shape(bladePoints.map(v => new THREE.Vector2(v.x, v.z)));
            const bladeGeometry = new THREE.ExtrudeGeometry(bladeShape, {
                depth: 0.02,
                bevelEnabled: true,
                bevelThickness: 0.01,
                bevelSize: 0.01
            });
            const bladeMaterial = new THREE.MeshStandardMaterial({
                color: 0xcccccc,
                metalness: 0.95,
                roughness: 0.05,
                emissive: 0x222222,
                emissiveIntensity: 0.2
            });
            const bladeMesh = new THREE.Mesh(bladeGeometry, bladeMaterial);
            group.add(bladeMesh);
            
            // 손잡이
            const handle = new THREE.BoxGeometry(0.06, 0.06, 0.12);
            const handleMesh = new THREE.Mesh(handle, new THREE.MeshStandardMaterial({
                color: 0x1a1a1a,
                metalness: 0.8,
                roughness: 0.2
            }));
            handleMesh.position.set(0, 0, -0.1);
            group.add(handleMesh);
            
            // 회전 애니메이션
            bladeMesh.userData.rotationSpeed = 0.02;
            
            break;
        }
        
        // ==================== 총검 ====================
        case 'BAYONET':
        case 'bayonet': {
            // 칼날
            const blade = new THREE.BoxGeometry(0.05, 0.05, 0.3);
            const bladeMesh = new THREE.Mesh(blade, new THREE.MeshStandardMaterial({
                color: 0xaaaaaa,
                metalness: 0.9,
                roughness: 0.1
            }));
            bladeMesh.position.set(0, 0, 0.15);
            group.add(bladeMesh);
            
            // 결합 링
            const ring = new THREE.TorusGeometry(0.04, 0.01, 8, 16);
            const ringMesh = new THREE.Mesh(ring, darkMetal);
            ringMesh.position.set(0, 0, -0.05);
            ringMesh.rotation.y = Math.PI / 2;
            group.add(ringMesh);
            
            break;
        }
        
        // ==================== 마이크로 우지 ====================
        case 'MICRO_UZI':
        case 'micro_uzi': {
            // 총몸
            const body = new THREE.BoxGeometry(0.2 * scale, 0.08 * scale, 0.5 * scale);
            const bodyMesh = new THREE.Mesh(body, baseMaterial);
            group.add(bodyMesh);
            
            // 총열
            const barrel = new THREE.CylinderGeometry(0.018 * scale, 0.018 * scale, 0.35 * scale, 16);
            const barrelMesh = new THREE.Mesh(barrel, baseMaterial);
            barrelMesh.position.set(0, 0, 0.4);
            group.add(barrelMesh);
            
            // 탄창
            const magazine = new THREE.BoxGeometry(0.12 * scale, 0.28 * scale, 0.06 * scale);
            const magMesh = new THREE.Mesh(magazine, baseMaterial);
            magMesh.position.set(0, -0.22, -0.1);
            group.add(magMesh);
            
            // 손잡이 (접이식)
            const grip = new THREE.BoxGeometry(0.08 * scale, 0.25 * scale, 0.08 * scale);
            const gripMesh = new THREE.Mesh(grip, baseMaterial);
            gripMesh.position.set(0.12, -0.15, -0.1);
            group.add(gripMesh);
            
            break;
        }
        
        // ==================== AWP ====================
        case 'AWP':
        case 'awp': {
            // 총몸
            const body = new THREE.BoxGeometry(0.25 * scale, 0.12 * scale, 1.6 * scale);
            const bodyMesh = new THREE.Mesh(body, baseMaterial);
            group.add(bodyMesh);
            
            // 총열
            const barrel = new THREE.CylinderGeometry(0.03 * scale, 0.03 * scale, 1.2 * scale, 16);
            const barrelMesh = new THREE.Mesh(barrel, darkMetal);
            barrelMesh.position.set(0, 0, 0.8);
            group.add(barrelMesh);
            
            // 개머리판
            const stock = new THREE.BoxGeometry(0.22 * scale, 0.18 * scale, 0.5 * scale);
            const stockMesh = new THREE.Mesh(stock, new THREE.MeshStandardMaterial({ color: 0x2a2a2a }));
            stockMesh.position.set(0, 0, -0.55);
            group.add(stockMesh);
            
            // 스코프
            const scopeBody = new THREE.CylinderGeometry(0.06 * scale, 0.06 * scale, 0.4 * scale, 16);
            const scopeMesh = new THREE.Mesh(scopeBody, darkMetal);
            scopeMesh.position.set(0, 0.15, 0.3);
            scopeMesh.rotation.x = Math.PI / 2;
            group.add(scopeMesh);
            
            // 스코프 렌즈
            const lens = new THREE.CylinderGeometry(0.055 * scale, 0.055 * scale, 0.02 * scale, 16);
            const lensMaterial = new THREE.MeshStandardMaterial({
                color: 0x0000ff,
                transparent: true,
                opacity: 0.3,
                metalness: 0.1,
                roughness: 0.1
            });
            const frontLens = new THREE.Mesh(lens, lensMaterial);
            frontLens.position.set(0, 0.15, 0.5);
            frontLens.rotation.x = Math.PI / 2;
            group.add(frontLens);
            
            const rearLens = new THREE.Mesh(lens, lensMaterial);
            rearLens.position.set(0, 0.15, 0.1);
            rearLens.rotation.x = Math.PI / 2;
            group.add(rearLens);
            
            break;
        }
        
        // 기본 모델
        default: {
            const body = new THREE.BoxGeometry(0.3 * scale, 0.1 * scale, 1.0 * scale);
            const bodyMesh = new THREE.Mesh(body, baseMaterial);
            group.add(bodyMesh);
        }
    }
    
    // 무기 위치 설정 (1인칭 뷰)
    group.position.set(0.4, -0.3, -0.6);
    group.rotation.y = Math.PI;
    group.rotation.x = 0.1; // 살짝 기울임
    group.visible = false;
    
    // 모든 메쉬에 그림자 설정
    group.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = false;
        }
    });
    
    // 애니메이션 데이터 저장
    weaponAnimations[weaponId] = {
        reloadType: weaponData.animation?.reloadType || 'magazine',
        drawTime: weaponData.animation?.drawTime || 800,
        attackTime: weaponData.animation?.attackTime || 500
    };
    
    weaponModels[weaponId] = group;
    return group;
}

// ==================== 무기 애니메이션 ====================
function animateWeaponReload(weaponId, duration, weaponData) {
    const model = weaponModels[weaponId];
    if (!model) return;
    
    // 고급 재장전 애니메이션 사용
    if (typeof createReloadAnimation === 'function') {
        const animation = createReloadAnimation(weaponId, model, weaponData || {});
        if (animation && animation.play) {
            animation.play();
            return;
        }
    }
    
    // 기본 애니메이션 (폴백)
    const anim = weaponAnimations[weaponId];
    if (!anim) return;
    
    switch(anim.reloadType) {
        case 'magazine':
            animateMagazineReload(model, duration);
            break;
        case 'cylinder':
            animateCylinderReload(model, duration);
            break;
        case 'break_action':
            animateBreakActionReload(model, duration);
            break;
        case 'bolt_action':
            animateBoltActionReload(model, duration);
            break;
        case 'pump':
            animatePumpActionReload(model, duration);
            break;
    }
}

function animateMagazineReload(model, duration) {
    const magazine = model.getObjectByName('magazine') || model.children.find(c => c.position.y < 0);
    if (!magazine) return;
    
    const startY = magazine.position.y;
    const dropY = startY - 0.3;
    const finalY = startY;
    
    let progress = 0;
    const animate = () => {
        progress += 16 / duration;
        if (progress < 0.3) {
            // 탄창 떨어뜨리기
            magazine.position.y = THREE.MathUtils.lerp(startY, dropY, progress / 0.3);
        } else if (progress < 0.7) {
            // 새 탄창 삽입
            magazine.position.y = THREE.MathUtils.lerp(dropY, finalY, (progress - 0.3) / 0.4);
        }
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    };
    animate();
}

function animateCylinderReload(model, duration) {
    const cylinder = model.children.find(c => c.geometry?.type === 'CylinderGeometry' && c.rotation.z !== 0);
    if (!cylinder) return;
    
    let rotation = 0;
    const totalRotation = (Math.PI * 2) / 6; // 6발
    const animate = () => {
        rotation += totalRotation / (duration / 16);
        cylinder.rotation.z += totalRotation / (duration / 16);
        
        if (rotation < totalRotation) {
            requestAnimationFrame(animate);
        }
    };
    animate();
}

function animateBreakActionReload(model, duration) {
    const barrel = model.children.find(c => c.position.z > 0.5);
    if (!barrel) return;
    
    const startRot = barrel.rotation.x;
    let progress = 0;
    const animate = () => {
        progress += 16 / duration;
        if (progress < 0.5) {
            barrel.rotation.x = THREE.MathUtils.lerp(startRot, Math.PI / 4, progress / 0.5);
        } else {
            barrel.rotation.x = THREE.MathUtils.lerp(Math.PI / 4, startRot, (progress - 0.5) / 0.5);
        }
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    };
    animate();
}

function animateBoltActionReload(model, duration) {
    // 볼트 핸들 생성
    const boltHandle = new THREE.BoxGeometry(0.05, 0.05, 0.15);
    const boltMesh = new THREE.Mesh(boltHandle, new THREE.MeshStandardMaterial({ color: 0x333333 }));
    boltMesh.position.set(0.12, 0.05, 0.2);
    model.add(boltMesh);
    
    let progress = 0;
    const startZ = boltMesh.position.z;
    const animate = () => {
        progress += 16 / duration;
        if (progress < 0.3) {
            boltMesh.position.z = THREE.MathUtils.lerp(startZ, startZ - 0.2, progress / 0.3);
        } else if (progress < 0.6) {
            boltMesh.position.z = startZ - 0.2;
        } else {
            boltMesh.position.z = THREE.MathUtils.lerp(startZ - 0.2, startZ, (progress - 0.6) / 0.4);
        }
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            model.remove(boltMesh);
        }
    };
    animate();
}

function animatePumpActionReload(model, duration) {
    const pump = model.children.find(c => c.position.z > 0.3 && c.position.z < 0.7);
    if (!pump) return;
    
    const startZ = pump.position.z;
    let progress = 0;
    const animate = () => {
        progress += 16 / duration;
        if (progress < 0.5) {
            pump.position.z = THREE.MathUtils.lerp(startZ, startZ - 0.15, progress / 0.5);
        } else {
            pump.position.z = THREE.MathUtils.lerp(startZ - 0.15, startZ, (progress - 0.5) / 0.5);
        }
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    };
    animate();
}

// ==================== 무기 발사 애니메이션 ====================
function animateWeaponFire(weaponId, recoil) {
    const model = weaponModels[weaponId];
    if (!model) return;
    
    const recoilAmount = recoil || 0.05;
    const originalRotation = model.rotation.x;
    
    // 반동
    model.rotation.x += recoilAmount;
    model.position.z += 0.02;
    
    // 복원
    setTimeout(() => {
        model.rotation.x = originalRotation;
        model.position.z -= 0.02;
    }, 50);
    
    // 총열 반짝임
    const barrel = model.children.find(c => c.geometry?.type === 'CylinderGeometry');
    if (barrel) {
        const originalEmissive = barrel.material.emissive.clone();
        barrel.material.emissive.setHex(0xff6600);
        barrel.material.emissiveIntensity = 0.5;
        
        setTimeout(() => {
            barrel.material.emissive.copy(originalEmissive);
            barrel.material.emissiveIntensity = 0;
        }, 100);
    }
}

// ==================== 무기 제조 애니메이션 ====================
function animateWeaponDraw(weaponId) {
    const model = weaponModels[weaponId];
    if (!model) return;
    
    const anim = weaponAnimations[weaponId];
    if (!anim) return;
    
    model.visible = true;
    model.position.y = -0.5;
    model.rotation.x = Math.PI / 3;
    model.scale.set(0.5, 0.5, 0.5);
    
    const targetY = -0.3;
    const targetRot = 0;
    const targetScale = 1;
    
    let progress = 0;
    const duration = anim.drawTime || 800;
    
    const animate = () => {
        progress += 16 / duration;
        const t = easeOutCubic(progress);
        
        model.position.y = THREE.MathUtils.lerp(-0.5, targetY, t);
        model.rotation.x = THREE.MathUtils.lerp(Math.PI / 3, targetRot, t);
        model.scale.setScalar(THREE.MathUtils.lerp(0.5, targetScale, t));
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    };
    animate();
}

function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

// ==================== 무기 숨기기 애니메이션 ====================
function animateWeaponHolster(weaponId) {
    const model = weaponModels[weaponId];
    if (!model) return;
    
    const startY = model.position.y;
    const startRot = model.rotation.x;
    const startScale = model.scale.x;
    
    let progress = 0;
    const animate = () => {
        progress += 16 / 400;
        const t = easeInCubic(progress);
        
        model.position.y = THREE.MathUtils.lerp(startY, -0.5, t);
        model.rotation.x = THREE.MathUtils.lerp(startRot, Math.PI / 3, t);
        model.scale.setScalar(THREE.MathUtils.lerp(startScale, 0.5, t));
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            model.visible = false;
        }
    };
    animate();
}

function easeInCubic(t) {
    return t * t * t;
}

// ==================== 무기 변경 ====================
function changeWeapon(weaponId, weaponData) {
    // 이전 무기 제거
    if (currentWeaponModel && currentWeaponModel.parent) {
        animateWeaponHolster(currentWeaponModel.userData.weaponId);
        setTimeout(() => {
            if (currentWeaponModel && currentWeaponModel.parent) {
                currentWeaponModel.parent.remove(currentWeaponModel);
            }
        }, 400);
    }
    
    // 새 무기 생성/표시
    const model = createWeaponModel(weaponId, weaponData);
    
    // 1인칭 뷰 설정
    if (typeof setupWeaponFirstPersonView === 'function') {
        setupWeaponFirstPersonView(model);
    } else {
        model.position.set(0.4, -0.3, -0.6);
        model.rotation.y = Math.PI;
        model.rotation.x = 0.1;
        model.visible = false;
    }
    
    if (camera) {
        camera.add(model);
    }
    
    // 3D 제조 애니메이션 (고급)
    if (typeof create3DDrawAnimation === 'function') {
        const drawAnim = create3DDrawAnimation(model, weaponData);
        if (drawAnim && drawAnim.play) {
            drawAnim.play();
        } else {
            // 폴백: 기본 드로우 애니메이션
            animateWeaponDraw(weaponId);
        }
    } else {
        // 폴백: 기본 드로우 애니메이션
        animateWeaponDraw(weaponId);
    }
    
    // 아이들 애니메이션 시작
    setTimeout(() => {
        if (typeof create3DIdleAnimation === 'function') {
            const idleAnim = create3DIdleAnimation(model);
            if (idleAnim && idleAnim.play) {
                idleAnim.play();
            }
        }
    }, 1000);
    
    currentWeaponModel = model;
    weaponGroup = model; // 로컬 weaponGroup 업데이트
    model.userData.weaponId = weaponId;
    
    // weaponGroup 전역 변수 업데이트 (3D 애니메이션용)
    if (typeof window !== 'undefined') {
        window.weaponGroup = model;
    }
}

// 전역으로 내보내기
window.createWeaponModel = createWeaponModel;
window.animateWeaponReload = animateWeaponReload;
window.animateWeaponFire = animateWeaponFire;
window.animateWeaponDraw = animateWeaponDraw;
window.changeWeapon = changeWeapon;
window.weaponModels = weaponModels;

