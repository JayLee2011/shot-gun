// ==================== 모든 무기 3D 애니메이션 시스템 ====================
// 고품질 3D 무기 애니메이션 (발사, 재장전, 드로우, 아이들)

const weapon3DAnimations = {};
let globalScene = null;

// 전역 scene 설정
function setGlobalScene(sceneInstance) {
    globalScene = sceneInstance;
    window.scene = sceneInstance; // 하위 호환성
}

// ==================== 3D 발사 애니메이션 ====================
function create3DFireAnimation(weaponModel, weaponData) {
    if (!weaponModel) return null;
    
    const animation = {
        model: weaponModel,
        isFiring: false,
        recoilAmount: weaponData?.recoil || 1.0,
        components: {}
    };
    
    // 총열 찾기
    weaponModel.traverse((child) => {
        if (child.name.toLowerCase().includes('barrel') || child.userData.isBarrel) {
            animation.components.barrel = child;
        }
        if (child.name.toLowerCase().includes('muzzle') || child.userData.isMuzzle) {
            animation.components.muzzle = child;
        }
        if (child.name.toLowerCase().includes('bolt') || child.userData.isBolt) {
            animation.components.bolt = child;
        }
        if (child.name.toLowerCase().includes('slide') || child.userData.isSlide) {
            animation.components.slide = child;
        }
    });
    
    animation.play = function() {
        if (this.isFiring) return;
        this.isFiring = true;
        
        const startTime = performance.now();
        const duration = 150; // 발사 애니메이션 지속 시간
        
        // 초기 위치/회전 저장
        const startPos = this.model.position.clone();
        const startRot = this.model.rotation.clone();
        const startRotX = startRot.x;
        const startRotY = startRot.y;
        
        // 총열/볼트 초기 위치
        const barrelStartPos = this.components.barrel ? this.components.barrel.position.clone() : null;
        const boltStartPos = this.components.bolt ? this.components.bolt.position.clone() : null;
        const slideStartPos = this.components.slide ? this.components.slide.position.clone() : null;
        
        const animate = () => {
            const elapsed = performance.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            if (progress < 1) {
                // 반동 애니메이션 (3D)
                const recoilIntensity = this.recoilAmount;
                
                // 총 전체 뒤로 이동 (Z축)
                const recoilZ = Math.sin(progress * Math.PI) * recoilIntensity * 0.1;
                this.model.position.z = startPos.z - recoilZ;
                
                // 총 전체 위로 올라감 (Y축)
                const recoilY = Math.sin(progress * Math.PI) * recoilIntensity * 0.05;
                this.model.position.y = startPos.y + recoilY;
                
                // 총 회전 (X축 - 위로 기울어짐)
                const recoilRotX = Math.sin(progress * Math.PI) * recoilIntensity * 0.2;
                this.model.rotation.x = startRotX + recoilRotX;
                
                // 총 좌우 회전 (Y축)
                const recoilRotY = (Math.random() - 0.5) * recoilIntensity * 0.05;
                this.model.rotation.y = startRotY + recoilRotY;
                
                // 볼트 액션 (자동/반자동 무기)
                if (this.components.bolt && weaponData?.category !== 'pistol') {
                    const boltPull = Math.sin(progress * Math.PI * 2) * 0.15;
                    this.components.bolt.position.z = (boltStartPos?.z || 0) - boltPull;
                }
                
                // 슬라이드 액션 (권총)
                if (this.components.slide && weaponData?.category === 'pistol') {
                    const slidePull = Math.sin(progress * Math.PI * 2) * 0.08;
                    this.components.slide.position.z = (slideStartPos?.z || 0) - slidePull;
                }
                
                // 총열 짧은 움직임 (피스톤 효과)
                if (this.components.barrel && weaponData?.category === 'rifle') {
                    const barrelRecoil = Math.sin(progress * Math.PI) * 0.02;
                    this.components.barrel.position.z = (barrelStartPos?.z || 0) + barrelRecoil;
                }
                
                requestAnimationFrame(animate);
            } else {
                // 원위치
                this.model.position.copy(startPos);
                this.model.rotation.copy(startRot);
                if (boltStartPos && this.components.bolt) {
                    this.components.bolt.position.copy(boltStartPos);
                }
                if (slideStartPos && this.components.slide) {
                    this.components.slide.position.copy(slideStartPos);
                }
                if (barrelStartPos && this.components.barrel) {
                    this.components.barrel.position.copy(barrelStartPos);
                }
                this.isFiring = false;
            }
        };
        
        animate();
    };
    
    return animation;
}

// ==================== 3D 재장전 애니메이션 ====================
function create3DReloadAnimation(weaponModel, weaponData) {
    if (!weaponModel) return null;
    
    const animation = {
        model: weaponModel,
        isReloading: false,
        components: {},
        reloadType: weaponData?.animation?.reloadType || 'magazine'
    };
    
    // 무기 부품 찾기 (더 정확하게)
    weaponModel.traverse((child) => {
        const name = child.name.toLowerCase();
        const userData = child.userData || {};
        
        if ((name.includes('mag') || userData.isMagazine) && !animation.components.magazine) {
            animation.components.magazine = child;
        }
        if ((name.includes('bolt') || userData.isBolt) && !animation.components.bolt) {
            animation.components.bolt = child;
        }
        if ((name.includes('cylinder') || userData.isCylinder) && !animation.components.cylinder) {
            animation.components.cylinder = child;
        }
        if ((name.includes('pump') || userData.isPump) && !animation.components.pump) {
            animation.components.pump = child;
        }
        if ((name.includes('barrel') && userData.canBreak) && !animation.components.barrel) {
            animation.components.barrel = child;
        }
        if ((name.includes('eject') || userData.isEjector) && !animation.components.ejector) {
            animation.components.ejector = child;
        }
        if ((name.includes('slide') || userData.isSlide) && !animation.components.slide) {
            animation.components.slide = child;
        }
    });
    
    // 탄창이 없으면 생성
    if (!animation.components.magazine && animation.reloadType === 'magazine') {
        animation.components.magazine = create3DMagazineProxy(weaponModel);
    }
    
    const duration = weaponData?.reloadTime || 2500;
    
    // 재장전 타입별 3D 애니메이션
    switch(animation.reloadType) {
        case 'magazine':
            setup3DMagazineReload(animation, duration);
            break;
        case 'cylinder':
            setup3DCylinderReload(animation, duration);
            break;
        case 'bolt_action':
            setup3DBoltActionReload(animation, duration);
            break;
        case 'pump':
            setup3DPumpReload(animation, duration);
            break;
        case 'break_action':
            setup3DBreakActionReload(animation, duration);
            break;
        case 'bullpup':
            setup3DBullpupReload(animation, duration);
            break;
        case 'drum':
            setup3DDrumReload(animation, duration);
            break;
        default:
            setup3DMagazineReload(animation, duration);
    }
    
    return animation;
}

// 3D 탄창 교환 애니메이션
function setup3DMagazineReload(animation, duration) {
    const mag = animation.components.magazine;
    if (!mag) return;
    
    const startPos = mag.position.clone();
    const startRot = mag.rotation.clone();
    const startScale = mag.scale.clone();
    
    animation.play = function() {
        if (this.isReloading) return;
        this.isReloading = true;
        
        const startTime = performance.now();
        let oldMag = null;
        
        const animate = () => {
            const elapsed = performance.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            if (progress < 1) {
                // 0-0.15: 탄창 떨어뜨리기 (3D 물리)
                if (progress < 0.15) {
                    const t = progress / 0.15;
                    const easeOut = 1 - Math.pow(1 - t, 3);
                    
                    mag.position.y = THREE.MathUtils.lerp(startPos.y, startPos.y - 0.3, easeOut);
                    mag.rotation.z += 0.05 * t; // 회전 효과
                    
                    if (t > 0.1 && !oldMag) {
                        oldMag = create3DOldMagazine(mag, this.model);
                    }
                }
                // 0.15-0.5: 탄창 제거
                else if (progress < 0.5) {
                    const t = (progress - 0.15) / 0.35;
                    mag.position.y = startPos.y - 0.3 - t * 0.5;
                    mag.scale.setScalar(THREE.MathUtils.lerp(1, 0.8, t));
                    
                    if (oldMag) {
                        oldMag.position.y -= 0.03;
                        oldMag.rotation.y += 0.08;
                        oldMag.rotation.z += 0.05;
                    }
                }
                // 0.5-0.85: 새 탄창 삽입 (3D 움직임)
                else if (progress < 0.85) {
                    const t = (progress - 0.5) / 0.35;
                    const easeIn = t * t;
                    
                    mag.scale.setScalar(THREE.MathUtils.lerp(0.8, 1, t));
                    mag.position.y = THREE.MathUtils.lerp(startPos.y - 0.8, startPos.y, easeIn);
                    mag.position.z = startPos.z + Math.sin(t * Math.PI) * 0.05; // 앞으로 밀기
                }
                // 0.85-1.0: 탄창 고정
                else {
                    const t = (progress - 0.85) / 0.15;
                    const bounce = Math.sin(t * Math.PI / 2);
                    
                    mag.position.y = startPos.y + bounce * 0.02;
                    mag.rotation.copy(startRot);
                    mag.scale.copy(startScale);
                }
                
                requestAnimationFrame(animate);
            } else {
                mag.position.copy(startPos);
                mag.rotation.copy(startRot);
                mag.scale.copy(startScale);
                
                if (oldMag && oldMag.parent) {
                    oldMag.parent.remove(oldMag);
                }
                
                this.isReloading = false;
            }
        };
        
        animate();
    };
}

// 3D 구형 탄창 생성 (떨어뜨리는 용)
function create3DOldMagazine(originalMag, weaponModel) {
    const oldMag = originalMag.clone();
    oldMag.name = 'old_magazine';
    
    // 월드 좌표계에서 위치 계산
    const worldPos = new THREE.Vector3();
    originalMag.getWorldPosition(worldPos);
    
    const worldRot = new THREE.Quaternion();
    originalMag.getWorldQuaternion(worldRot);
    
    const worldScale = new THREE.Vector3();
    originalMag.getWorldScale(worldScale);
    
    // 로컬 좌표계로 변환
    weaponModel.getWorldQuaternion(new THREE.Quaternion()).inverse().applyToVector3(
        worldPos.sub(weaponModel.getWorldPosition(new THREE.Vector3()))
    );
    
    oldMag.position.copy(worldPos);
    oldMag.rotation.copy(originalMag.rotation);
    oldMag.scale.copy(worldScale);
    
    weaponModel.add(oldMag);
    
    // 물리 효과 (중력)
    const velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        -1,
        (Math.random() - 0.5) * 2
    );
    const angularVel = new THREE.Vector3(
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 5
    );
    
    let life = 2;
    let lastTime = performance.now();
    
    const update = () => {
        const currentTime = performance.now();
        const deltaTime = (currentTime - lastTime) / 1000;
        lastTime = currentTime;
        
        life -= deltaTime;
        
        if (life > 0 && oldMag.parent) {
            // 위치 업데이트
            oldMag.position.add(velocity.clone().multiplyScalar(deltaTime));
            
            // 회전 업데이트
            oldMag.rotation.x += angularVel.x * deltaTime;
            oldMag.rotation.y += angularVel.y * deltaTime;
            oldMag.rotation.z += angularVel.z * deltaTime;
            
            // 중력
            velocity.y -= 9.8 * deltaTime;
            
            // 공기 저항
            velocity.multiplyScalar(Math.pow(0.95, deltaTime * 60));
            angularVel.multiplyScalar(Math.pow(0.9, deltaTime * 60));
            
            // 바닥 충돌
            if (oldMag.position.y < 0.05) {
                oldMag.position.y = 0.05;
                velocity.y *= -0.3;
                velocity.x *= 0.5;
                velocity.z *= 0.5;
            }
            
            // 페이드 아웃
            oldMag.traverse((child) => {
                if (child.isMesh && child.material) {
                    const alpha = Math.min(life / 0.5, 1);
                    if (child.material.opacity !== undefined) {
                        child.material.opacity = alpha;
                        child.material.transparent = alpha < 1;
                    }
                }
            });
            
            requestAnimationFrame(update);
        } else {
            if (oldMag.parent) {
                oldMag.parent.remove(oldMag);
            }
            oldMag.traverse((child) => {
                if (child.geometry) child.geometry.dispose();
                if (child.material) child.material.dispose();
            });
        }
    };
    
    update();
    return oldMag;
}

// 3D 탄창 프록시 생성
function create3DMagazineProxy(weaponModel) {
    const proxy = new THREE.Group();
    proxy.name = 'magazine_proxy';
    
    // 탄창 지오메트리
    const magBody = new THREE.BoxGeometry(0.15, 0.3, 0.08);
    const magMaterial = new THREE.MeshStandardMaterial({
        color: 0x333333,
        metalness: 0.8,
        roughness: 0.2
    });
    const magMesh = new THREE.Mesh(magBody, magMaterial);
    magMesh.name = 'mag_body';
    proxy.add(magMesh);
    
    // 탄약 부분
    const ammoGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.25, 16);
    const ammoMat = new THREE.MeshStandardMaterial({
        color: 0xffaa00,
        metalness: 0.9,
        roughness: 0.1
    });
    const ammoMesh = new THREE.Mesh(ammoGeo, ammoMat);
    ammoMesh.rotation.x = Math.PI / 2;
    ammoMesh.position.y = -0.025;
    ammoMesh.name = 'ammo';
    proxy.add(ammoMesh);
    
    proxy.position.set(0, -0.25, -0.15);
    proxy.userData.isMagazine = true;
    
    weaponModel.add(proxy);
    return proxy;
}

// 3D 실린더 재장전 (리볼버)
function setup3DCylinderReload(animation, duration) {
    const cylinder = animation.components.cylinder;
    if (!cylinder) return;
    
    const startRot = cylinder.rotation.z;
    const chamberCount = 6;
    const rotationPerChamber = (Math.PI * 2) / chamberCount;
    
    animation.play = function() {
        if (this.isReloading) return;
        this.isReloading = true;
        
        const startTime = performance.now();
        let lastChamber = -1;
        
        const animate = () => {
            const elapsed = performance.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            if (progress < 1) {
                // 실린더 회전
                const rotationProgress = progress * chamberCount;
                cylinder.rotation.z = startRot + rotationProgress * rotationPerChamber;
                
                // 각 챔버마다 탄피 배출
                const currentChamber = Math.floor(rotationProgress);
                if (currentChamber > lastChamber) {
                    lastChamber = currentChamber;
                    eject3DRevolverShell(this.model, currentChamber, chamberCount);
                }
                
                requestAnimationFrame(animate);
            } else {
                cylinder.rotation.z = startRot;
                this.isReloading = false;
            }
        };
        
        animate();
    };
}

// 3D 리볼버 탄피 배출
function eject3DRevolverShell(weaponModel, chamberIndex, totalChambers) {
    if (!globalScene) return;
    
    const angle = (chamberIndex / totalChambers) * Math.PI * 2;
    const radius = 0.06;
    
    const worldPos = new THREE.Vector3();
    weaponModel.getWorldPosition(worldPos);
    
    const ejectPos = new THREE.Vector3(
        worldPos.x + Math.cos(angle) * radius,
        worldPos.y,
        worldPos.z + Math.sin(angle) * radius
    );
    
    create3DShellEject(ejectPos, new THREE.Vector3(
        Math.cos(angle) * 3,
        1.5 + Math.random(),
        Math.sin(angle) * 3
    ), 'revolver');
}

// 3D 볼트 액션 재장전
function setup3DBoltActionReload(animation, duration) {
    const bolt = animation.components.bolt;
    if (!bolt) {
        // 볼트 핸들 생성
        bolt = create3DBoltHandle(animation.model);
        animation.components.bolt = bolt;
    }
    
    const startPos = bolt.position.clone();
    const startRot = bolt.rotation.clone();
    
    animation.play = function() {
        if (this.isReloading) return;
        this.isReloading = true;
        
        const startTime = performance.now();
        let shellEjected = false;
        
        const animate = () => {
            const elapsed = performance.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            if (progress < 1) {
                // 0-0.2: 볼트 뒤로 당기기
                if (progress < 0.2) {
                    const t = progress / 0.2;
                    const easeOut = 1 - Math.pow(1 - t, 3);
                    bolt.position.z = THREE.MathUtils.lerp(startPos.z, startPos.z - 0.25, easeOut);
                }
                // 0.2-0.25: 탄피 배출
                else if (progress < 0.25 && !shellEjected) {
                    shellEjected = true;
                    eject3DBoltActionShell(this.model);
                }
                // 0.25-0.5: 볼트 앞으로 밀기
                else if (progress < 0.5) {
                    const t = (progress - 0.25) / 0.25;
                    const easeIn = t * t;
                    bolt.position.z = THREE.MathUtils.lerp(startPos.z - 0.25, startPos.z, easeIn);
                }
                // 0.5-0.6: 볼트 회전하여 고정
                else if (progress < 0.6) {
                    const t = (progress - 0.5) / 0.1;
                    bolt.rotation.z = THREE.MathUtils.lerp(startRot.z, startRot.z + Math.PI / 6, t);
                }
                // 0.6-1.0: 볼트 회전 원위치
                else {
                    const t = (progress - 0.6) / 0.4;
                    bolt.rotation.z = THREE.MathUtils.lerp(startRot.z + Math.PI / 6, startRot.z, t);
                }
                
                requestAnimationFrame(animate);
            } else {
                bolt.position.copy(startPos);
                bolt.rotation.copy(startRot);
                this.isReloading = false;
                shellEjected = false;
            }
        };
        
        animate();
    };
}

// 3D 볼트 핸들 생성
function create3DBoltHandle(weaponModel) {
    const handleGroup = new THREE.Group();
    handleGroup.name = 'bolt_handle';
    
    // 볼트 핸들 지오메트리
    const handleGeo = new THREE.BoxGeometry(0.04, 0.04, 0.18);
    const handleMat = new THREE.MeshStandardMaterial({
        color: 0x333333,
        metalness: 0.9,
        roughness: 0.2
    });
    const handleMesh = new THREE.Mesh(handleGeo, handleMat);
    handleMesh.name = 'handle_body';
    handleGroup.add(handleMesh);
    
    // 볼트 구 (회전용)
    const ballGeo = new THREE.SphereGeometry(0.02, 8, 8);
    const ballMat = new THREE.MeshStandardMaterial({
        color: 0x444444,
        metalness: 0.8,
        roughness: 0.3
    });
    const ballMesh = new THREE.Mesh(ballGeo, ballMat);
    ballMesh.position.z = 0.1;
    ballMesh.name = 'handle_ball';
    handleGroup.add(ballMesh);
    
    handleGroup.position.set(0.15, 0.05, 0.25);
    handleGroup.userData.isBolt = true;
    
    weaponModel.add(handleGroup);
    return handleGroup;
}

// 3D 볼트 액션 탄피 배출
function eject3DBoltActionShell(weaponModel) {
    if (!globalScene) return;
    
    const worldPos = new THREE.Vector3();
    weaponModel.getWorldPosition(worldPos);
    
    create3DShellEject(
        new THREE.Vector3(worldPos.x + 0.12, worldPos.y + 0.05, worldPos.z),
        new THREE.Vector3(4, 1.5, 0.5),
        'rifle'
    );
}

// 3D 펌프 액션 재장전
function setup3DPumpReload(animation, duration) {
    const pump = animation.components.pump || create3DPumpHandle(animation.model);
    animation.components.pump = pump;
    
    const startPos = pump.position.clone();
    
    animation.play = function() {
        if (this.isReloading) return;
        this.isReloading = true;
        
        const startTime = performance.now();
        let shellEjected = false;
        
        const animate = () => {
            const elapsed = performance.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            if (progress < 1) {
                // 0-0.4: 펌프 뒤로 당기기
                if (progress < 0.4) {
                    const t = progress / 0.4;
                    const easeOut = 1 - Math.pow(1 - t, 3);
                    pump.position.z = THREE.MathUtils.lerp(startPos.z, startPos.z - 0.18, easeOut);
                }
                // 0.4-0.45: 탄피 배출
                else if (progress < 0.45 && !shellEjected) {
                    shellEjected = true;
                    eject3DPumpShell(this.model);
                }
                // 0.45-0.85: 펌프 앞으로 밀기
                else if (progress < 0.85) {
                    const t = (progress - 0.45) / 0.4;
                    const easeIn = t * t;
                    pump.position.z = THREE.MathUtils.lerp(startPos.z - 0.18, startPos.z, easeIn);
                }
                
                requestAnimationFrame(animate);
            } else {
                pump.position.copy(startPos);
                this.isReloading = false;
                shellEjected = false;
            }
        };
        
        animate();
    };
}

// 3D 펌프 핸들 생성
function create3DPumpHandle(weaponModel) {
    const pumpGroup = new THREE.Group();
    pumpGroup.name = 'pump_handle';
    
    // 펌프 본체
    const pumpGeo = new THREE.BoxGeometry(0.28, 0.1, 0.35);
    const pumpMat = new THREE.MeshStandardMaterial({
        color: 0x2a2a2a,
        metalness: 0.8,
        roughness: 0.3
    });
    const pumpMesh = new THREE.Mesh(pumpGeo, pumpMat);
    pumpMesh.name = 'pump_body';
    pumpGroup.add(pumpMesh);
    
    // 그립 부분
    const gripGeo = new THREE.BoxGeometry(0.15, 0.06, 0.1);
    const gripMat = new THREE.MeshStandardMaterial({
        color: 0x1a1a1a,
        roughness: 0.8,
        metalness: 0.1
    });
    const gripMesh = new THREE.Mesh(gripGeo, gripMat);
    gripMesh.position.set(0, -0.02, 0.2);
    gripMesh.name = 'pump_grip';
    pumpGroup.add(gripMesh);
    
    pumpGroup.position.set(0, 0, 0.55);
    pumpGroup.userData.isPump = true;
    
    weaponModel.add(pumpGroup);
    return pumpGroup;
}

// 3D 펌프 탄피 배출
function eject3DPumpShell(weaponModel) {
    if (!globalScene) return;
    
    const worldPos = new THREE.Vector3();
    weaponModel.getWorldPosition(worldPos);
    
    create3DShellEject(
        new THREE.Vector3(worldPos.x, worldPos.y, worldPos.z + 0.45),
        new THREE.Vector3(0, 1.8, 2.5),
        'shotgun'
    );
}

// 3D 절단식 재장전
function setup3DBreakActionReload(animation, duration) {
    const barrel = animation.components.barrel || animation.model.children.find(c => 
        c.position.z > 0.5
    );
    
    if (!barrel) return;
    
    animation.components.barrel = barrel;
    const startRot = barrel.rotation.x || 0;
    
    animation.play = function() {
        if (this.isReloading) return;
        this.isReloading = true;
        
        const startTime = performance.now();
        let shellsEjected = false;
        
        const animate = () => {
            const elapsed = performance.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            if (progress < 1) {
                // 0-0.3: 총열 열기
                if (progress < 0.3) {
                    const t = progress / 0.3;
                    const openAngle = Math.PI / 2.5;
                    barrel.rotation.x = THREE.MathUtils.lerp(startRot, openAngle, t);
                }
                // 0.3-0.35: 탄피 배출
                else if (progress < 0.35 && !shellsEjected) {
                    shellsEjected = true;
                    eject3DShotgunShells(this.model);
                }
                // 0.35-0.7: 총열 열린 상태
                else if (progress < 0.7) {
                    // 열린 상태 유지
                }
                // 0.7-1.0: 총열 닫기
                else {
                    const t = (progress - 0.7) / 0.3;
                    const openAngle = Math.PI / 2.5;
                    barrel.rotation.x = THREE.MathUtils.lerp(openAngle, startRot, t);
                }
                
                requestAnimationFrame(animate);
            } else {
                barrel.rotation.x = startRot;
                this.isReloading = false;
                shellsEjected = false;
            }
        };
        
        animate();
    };
}

// 3D 샷건 탄피 배출
function eject3DShotgunShells(weaponModel) {
    if (!globalScene) return;
    
    const worldPos = new THREE.Vector3();
    weaponModel.getWorldPosition(worldPos);
    
    // 더블 배럴이면 2개 배출
    for (let i = 0; i < 2; i++) {
        setTimeout(() => {
            create3DShellEject(
                new THREE.Vector3(worldPos.x + (i - 0.5) * 0.12, worldPos.y, worldPos.z + 0.6),
                new THREE.Vector3(
                    (i - 0.5) * 2.5,
                    1.8 + Math.random() * 0.5,
                    2.5 + Math.random()
                ),
                'shotgun'
            );
        }, i * 80);
    }
}

// 3D 불펍식 재장전
function setup3DBullpupReload(animation, duration) {
    setup3DMagazineReload(animation, duration);
    
    // 불펍식은 탄창 위치가 뒤쪽
    animation.play = function() {
        const mag = this.components.magazine;
        if (mag) {
            const originalZ = mag.position.z;
            mag.position.z -= 0.35; // 뒤로 이동
            setup3DMagazineReload(animation, duration);
            animation.play.call(this);
            mag.position.z = originalZ;
        }
    };
}

// 3D 드럼 탄창 재장전
function setup3DDrumReload(animation, duration) {
    setup3DMagazineReload(animation, duration * 1.5); // 더 느리게
}

// ==================== 3D 드로우 애니메이션 ====================
function create3DDrawAnimation(weaponModel, weaponData) {
    if (!weaponModel) return null;
    
    const drawTime = weaponData?.animation?.drawTime || 800;
    const startY = -0.6;
    const startRotX = Math.PI / 2.5;
    const startScale = 0.4;
    
    const targetY = weaponModel.position.y;
    const targetRotX = weaponModel.rotation.x;
    const targetScale = 1;
    
    const play = function() {
        weaponModel.visible = true;
        weaponModel.position.y = startY;
        weaponModel.rotation.x = startRotX;
        weaponModel.scale.setScalar(startScale);
        
        const startTime = performance.now();
        
        const animate = () => {
            const elapsed = performance.now() - startTime;
            const progress = Math.min(elapsed / drawTime, 1);
            
            if (progress < 1) {
                const easeOut = 1 - Math.pow(1 - progress, 3);
                
                weaponModel.position.y = THREE.MathUtils.lerp(startY, targetY, easeOut);
                weaponModel.rotation.x = THREE.MathUtils.lerp(startRotX, targetRotX, easeOut);
                weaponModel.scale.setScalar(THREE.MathUtils.lerp(startScale, targetScale, easeOut));
                
                requestAnimationFrame(animate);
            } else {
                weaponModel.position.y = targetY;
                weaponModel.rotation.x = targetRotX;
                weaponModel.scale.setScalar(targetScale);
            }
        };
        
        animate();
    };
    
    return { play };
}

// ==================== 3D 아이들 애니메이션 ====================
function create3DIdleAnimation(weaponModel) {
    if (!weaponModel) return null;
    
    const startPos = weaponModel.position.clone();
    const startRot = weaponModel.rotation.clone();
    
    let animationId = null;
    
    const play = function() {
        if (animationId) return;
        
        const startTime = performance.now();
        
        const animate = () => {
            const elapsed = (performance.now() - startTime) / 1000;
            
            // 부드러운 호흡 효과
            const breathe = Math.sin(elapsed * 1.5) * 0.01;
            weaponModel.position.y = startPos.y + breathe;
            
            // 살짝 흔들림
            const sway = Math.sin(elapsed * 0.8) * 0.005;
            weaponModel.rotation.z = startRot.z + sway;
            
            animationId = requestAnimationFrame(animate);
        };
        
        animate();
    };
    
    const stop = function() {
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
        weaponModel.position.copy(startPos);
        weaponModel.rotation.copy(startRot);
    };
    
    return { play, stop };
}

// ==================== 3D 탄피 배출 ====================
function create3DShellEject(position, velocity, type = 'standard') {
    if (!globalScene) {
        globalScene = window.scene;
        if (!globalScene) {
            console.warn('Scene이 없어 탄피 배출 불가');
            return;
        }
    }
    
    // 탄피 지오메트리
    const shellGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.06, 16);
    let shellMat;
    
    switch(type) {
        case 'revolver':
            shellMat = new THREE.MeshStandardMaterial({
                color: 0xd4a574,
                metalness: 0.95,
                roughness: 0.25
            });
            shellGeo.parameters.radiusTop = 0.012;
            shellGeo.parameters.radiusBottom = 0.012;
            break;
        case 'shotgun':
            shellGeo.parameters.radiusTop = 0.028;
            shellGeo.parameters.radiusBottom = 0.028;
            shellGeo.parameters.height = 0.09;
            shellMat = new THREE.MeshStandardMaterial({
                color: 0xff7700,
                metalness: 0.8,
                roughness: 0.35
            });
            break;
        case 'rifle':
            shellGeo.parameters.radiusTop = 0.013;
            shellGeo.parameters.radiusBottom = 0.013;
            shellMat = new THREE.MeshStandardMaterial({
                color: 0xffaa00,
                metalness: 0.95,
                roughness: 0.2
            });
            break;
        default:
            shellMat = new THREE.MeshStandardMaterial({
                color: 0xffaa00,
                metalness: 0.9,
                roughness: 0.25
            });
    }
    
    const shell = new THREE.Mesh(shellGeo, shellMat);
    shell.position.copy(position);
    shell.rotation.x = Math.PI / 2;
    shell.rotation.y = Math.random() * Math.PI * 2;
    shell.rotation.z = Math.random() * Math.PI * 2;
    shell.castShadow = true;
    
    globalScene.add(shell);
    
    // 물리 시뮬레이션
    const vel = velocity.clone();
    const angularVel = new THREE.Vector3(
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 12
    );
    
    let life = 3;
    let lastTime = performance.now();
    
    const update = () => {
        const currentTime = performance.now();
        const deltaTime = (currentTime - lastTime) / 1000;
        lastTime = currentTime;
        
        life -= deltaTime;
        
        if (life > 0 && shell.parent) {
            // 위치 업데이트
            shell.position.add(vel.clone().multiplyScalar(deltaTime));
            
            // 회전 업데이트
            shell.rotation.x += angularVel.x * deltaTime;
            shell.rotation.y += angularVel.y * deltaTime;
            shell.rotation.z += angularVel.z * deltaTime;
            
            // 중력
            vel.y -= 9.8 * deltaTime;
            
            // 공기 저항
            vel.multiplyScalar(Math.pow(0.97, deltaTime * 60));
            angularVel.multiplyScalar(Math.pow(0.94, deltaTime * 60));
            
            // 바닥 충돌
            if (shell.position.y < 0.05) {
                shell.position.y = 0.05;
                vel.y *= -0.4;
                vel.x *= 0.6;
                vel.z *= 0.6;
                angularVel.multiplyScalar(0.5);
            }
            
            // 페이드 아웃
            const alpha = Math.min(life / 1.0, 1);
            shellMat.opacity = alpha;
            shellMat.transparent = alpha < 1;
            
            requestAnimationFrame(update);
        } else {
            if (shell.parent) {
                shell.parent.remove(shell);
            }
            shellGeo.dispose();
            shellMat.dispose();
        }
    };
    
    update();
}

// 전역으로 내보내기
window.weapon3DAnimations = weapon3DAnimations;
window.create3DFireAnimation = create3DFireAnimation;
window.create3DReloadAnimation = create3DReloadAnimation;
window.create3DDrawAnimation = create3DDrawAnimation;
window.create3DIdleAnimation = create3DIdleAnimation;
window.create3DShellEject = create3DShellEject;
window.setGlobalScene = setGlobalScene;


