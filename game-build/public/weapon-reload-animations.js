// ==================== 무기별 재장전 애니메이션 시스템 ====================
// 각 총마다 다른 장전 애니메이션 및 탄피 배출

const reloadAnimations = {};
const shellEjectionSystems = {};

// ==================== 재장전 애니메이션 생성 ====================
function createReloadAnimation(weaponId, weaponModel, weaponData) {
    if (!weaponId || !weaponModel) return null;
    
    if (reloadAnimations[weaponId]) {
        return reloadAnimations[weaponId];
    }
    
    if (!weaponData) {
        weaponData = { animation: {}, reloadTime: 2000 };
    }
    
    const animation = {
        weaponId: weaponId,
        model: weaponModel,
        reloadType: (weaponData.animation && weaponData.animation.reloadType) || 'magazine',
        duration: weaponData.reloadTime || 2000,
        isReloading: false,
        progress: 0,
        components: {}
    };
    
    // 무기 부품 찾기
    findWeaponComponents(weaponModel, animation);
    
    // 재장전 타입별 애니메이션 설정
    switch(animation.reloadType) {
        case 'magazine':
            setupMagazineReload(animation);
            break;
        case 'cylinder':
            setupCylinderReload(animation);
            break;
        case 'break_action':
            setupBreakActionReload(animation);
            break;
        case 'bolt_action':
            setupBoltActionReload(animation);
            break;
        case 'pump':
            setupPumpReload(animation);
            break;
        case 'bullpup':
            setupBullpupReload(animation);
            break;
        case 'drum':
            setupDrumReload(animation);
            break;
    }
    
    reloadAnimations[weaponId] = animation;
    return animation;
}

// 무기 부품 찾기
function findWeaponComponents(weaponModel, animation) {
    weaponModel.traverse((child) => {
        if (!child.isMesh && !child.isGroup) return;
        
        const name = child.name.toLowerCase();
        const userData = child.userData || {};
        
        // 탄창
        if ((name.includes('mag') || name.includes('탄창') || userData.isMagazine) && !animation.components.magazine) {
            animation.components.magazine = child;
        }
        
        // 볼트
        if ((name.includes('bolt') || name.includes('볼트') || userData.isBolt) && !animation.components.bolt) {
            animation.components.bolt = child;
        }
        
        // 실린더
        if ((name.includes('cylinder') || name.includes('실린더') || userData.isCylinder) && !animation.components.cylinder) {
            animation.components.cylinder = child;
        }
        
        // 펌프
        if ((name.includes('pump') || name.includes('펌프') || userData.isPump) && !animation.components.pump) {
            animation.components.pump = child;
        }
        
        // 총열 (절단식)
        if (name.includes('barrel') && userData.canBreak && !animation.components.barrel) {
            animation.components.barrel = child;
        }
        
        // 탄피 배출구
        if ((name.includes('eject') || name.includes('배출') || userData.isEjector) && !animation.components.ejector) {
            animation.components.ejector = child;
        }
    });
    
    // 부품이 없으면 자동으로 생성 또는 찾기
    if (!animation.components.magazine && animation.reloadType === 'magazine') {
        // y 좌표가 음수인 박스 형태의 메쉬 찾기 (탄창 가능성)
        const candidates = [];
        weaponModel.traverse((child) => {
            if (child.isMesh && child.position.y < 0 && child.geometry?.type === 'BoxGeometry') {
                candidates.push(child);
            }
        });
        if (candidates.length > 0) {
            animation.components.magazine = candidates[0];
            candidates[0].name = 'magazine';
            candidates[0].userData.isMagazine = true;
        } else {
            animation.components.magazine = createMagazineProxy(weaponModel);
        }
    }
    
    if (!animation.components.cylinder && animation.reloadType === 'cylinder') {
        const cylinder = weaponModel.children.find(c => 
            c.geometry?.type === 'CylinderGeometry' && (c.rotation.z !== 0 || c.userData.isCylinder)
        ) || weaponModel.children.find(c => 
            c.children && c.children.some(child => child.geometry?.type === 'CylinderGeometry' && child.rotation.z !== 0)
        );
        if (cylinder) {
            animation.components.cylinder = cylinder;
        }
    }
}

// 탄창 프록시 생성 (탄창이 없을 때)
function createMagazineProxy(weaponModel) {
    const proxy = new THREE.Group();
    proxy.name = 'magazine_proxy';
    proxy.position.set(0, -0.25, -0.15);
    weaponModel.add(proxy);
    return proxy;
}

// ==================== 탄창 교환 애니메이션 ====================
function setupMagazineReload(animation) {
    const mag = animation.components.magazine;
    if (!mag) return;
    
    animation.startPos = mag.position.clone();
    animation.startRot = mag.rotation.clone();
    
    animation.play = function() {
        if (this.isReloading) return;
        this.isReloading = true;
        this.progress = 0;
        
        const duration = this.duration;
        const mag = this.components.magazine;
        
        // 탄창 떨어뜨리기 (기존 탄창)
        const oldMag = createOldMagazine(mag, this.model);
        
        // 애니메이션 루프
        const startTime = performance.now();
        const animate = () => {
            const elapsed = performance.now() - startTime;
            this.progress = Math.min(elapsed / duration, 1);
            
            if (this.progress < 1) {
                // 0-0.2: 탄창 떨어뜨리기
                if (this.progress < 0.2) {
                    const t = this.progress / 0.2;
                    const dropY = this.startPos.y - 0.3;
                    mag.position.y = THREE.MathUtils.lerp(this.startPos.y, dropY, t);
                    if (oldMag) {
                        oldMag.position.y = THREE.MathUtils.lerp(this.startPos.y, dropY - 0.5, t);
                        oldMag.rotation.y += 0.1;
                    }
                }
                // 0.2-0.5: 탄창 제거
                else if (this.progress < 0.5) {
                    if (oldMag) {
                        oldMag.position.y -= 0.02;
                        oldMag.rotation.y += 0.05;
                    }
                    mag.position.y = this.startPos.y - 0.3;
                }
                // 0.5-0.8: 새 탄창 삽입
                else if (this.progress < 0.8) {
                    const t = (this.progress - 0.5) / 0.3;
                    const insertY = this.startPos.y - 0.3;
                    mag.position.y = THREE.MathUtils.lerp(insertY, this.startPos.y, t);
                    mag.position.z += Math.sin(t * Math.PI) * 0.05; // 살짝 앞으로
                }
                // 0.8-1.0: 탄창 고정
                else {
                    const t = (this.progress - 0.8) / 0.2;
                    mag.position.y = THREE.MathUtils.lerp(
                        this.startPos.y,
                        this.startPos.y + 0.02,
                        Math.sin(t * Math.PI / 2)
                    );
                }
                
                requestAnimationFrame(animate);
            } else {
                // 완료
                mag.position.copy(this.startPos);
                mag.rotation.copy(this.startRot);
                this.isReloading = false;
                
                if (oldMag && oldMag.parent) {
                    oldMag.parent.remove(oldMag);
                }
            }
        };
        
        animate();
    };
}

// 기존 탄창 생성 (떨어뜨리는 용)
function createOldMagazine(originalMag, weaponModel) {
    const geometry = originalMag.geometry.clone();
    const material = originalMag.material.clone();
    const oldMag = new THREE.Mesh(geometry, material);
    
    oldMag.position.copy(originalMag.getWorldPosition(new THREE.Vector3()));
    oldMag.rotation.copy(originalMag.getWorldRotation(new THREE.Quaternion()));
    oldMag.scale.copy(originalMag.getWorldScale(new THREE.Vector3()));
    
    weaponModel.getWorldQuaternion(new THREE.Quaternion()).inverse().applyToVector3(oldMag.position.sub(weaponModel.position));
    
    weaponModel.add(oldMag);
    return oldMag;
}

// ==================== 실린더 재장전 (리볼버) ====================
function setupCylinderReload(animation) {
    const cylinder = animation.components.cylinder;
    if (!cylinder) return;
    
    animation.startRot = cylinder.rotation.z;
    const chamberCount = 6;
    const rotationPerChamber = (Math.PI * 2) / chamberCount;
    
    animation.play = function() {
        if (this.isReloading) return;
        this.isReloading = true;
        this.progress = 0;
        
        const duration = this.duration;
        const startTime = performance.now();
        
        const animate = () => {
            const elapsed = performance.now() - startTime;
            this.progress = Math.min(elapsed / duration, 1);
            
            if (this.progress < 1) {
                // 실린더 회전하면서 탄피 배출
                const rotationProgress = this.progress * chamberCount;
                cylinder.rotation.z = this.startRot + rotationProgress * rotationPerChamber;
                
                // 각 챔버마다 탄피 배출
                const currentChamber = Math.floor(rotationProgress);
                if (currentChamber > (this.lastEjectedChamber || -1)) {
                    this.lastEjectedChamber = currentChamber;
                    ejectRevolverShell(this.model, currentChamber, chamberCount);
                }
                
                requestAnimationFrame(animate);
            } else {
                cylinder.rotation.z = this.startRot;
                this.isReloading = false;
                this.lastEjectedChamber = -1;
            }
        };
        
        animate();
    };
}

// 리볼버 탄피 배출
function ejectRevolverShell(weaponModel, chamberIndex, totalChambers) {
    const angle = (chamberIndex / totalChambers) * Math.PI * 2;
    const radius = 0.05;
    
    const worldPos = weaponModel.getWorldPosition(new THREE.Vector3());
    const ejectPos = new THREE.Vector3(
        worldPos.x + Math.cos(angle) * radius,
        worldPos.y,
        worldPos.z + Math.sin(angle) * radius
    );
    
    createShellEject(ejectPos, new THREE.Vector3(
        Math.cos(angle) * 2,
        1 + Math.random(),
        Math.sin(angle) * 2
    ), 'revolver');
}

// ==================== 절단식 재장전 (더블 배럴 샷건) ====================
function setupBreakActionReload(animation) {
    const barrel = animation.components.barrel || animation.model.children.find(c => 
        c.position.z > 0.5 && c.geometry?.type === 'CylinderGeometry'
    );
    
    if (!barrel) return;
    
    animation.startRot = barrel.rotation.x || 0;
    
    animation.play = function() {
        if (this.isReloading) return;
        this.isReloading = true;
        this.progress = 0;
        
        const duration = this.duration;
        const startTime = performance.now();
        let shellsEjected = false;
        
        const animate = () => {
            const elapsed = performance.now() - startTime;
            this.progress = Math.min(elapsed / duration, 1);
            
            if (this.progress < 1) {
                // 0-0.3: 총열 열기
                if (this.progress < 0.3) {
                    const t = this.progress / 0.3;
                    const openAngle = Math.PI / 3;
                    barrel.rotation.x = THREE.MathUtils.lerp(this.startRot, openAngle, t);
                }
                // 0.3-0.4: 탄피 배출
                else if (this.progress < 0.4 && !shellsEjected) {
                    shellsEjected = true;
                    ejectShotgunShells(this.model);
                }
                // 0.4-0.6: 총열 열린 상태 유지
                else if (this.progress < 0.6) {
                    // 열린 상태
                }
                // 0.6-0.8: 새 탄약 삽입
                else if (this.progress < 0.8) {
                    // 탄약 삽입 애니메이션
                }
                // 0.8-1.0: 총열 닫기
                else {
                    const t = (this.progress - 0.8) / 0.2;
                    const openAngle = Math.PI / 3;
                    barrel.rotation.x = THREE.MathUtils.lerp(openAngle, this.startRot, t);
                }
                
                requestAnimationFrame(animate);
            } else {
                barrel.rotation.x = this.startRot;
                this.isReloading = false;
                shellsEjected = false;
            }
        };
        
        animate();
    };
}

// 샷건 탄피 배출
function ejectShotgunShells(weaponModel) {
    const worldPos = weaponModel.getWorldPosition(new THREE.Vector3());
    
    // 더블 배럴이면 2개 배출
    for (let i = 0; i < 2; i++) {
        setTimeout(() => {
            createShellEject(
                new THREE.Vector3(worldPos.x + (i - 0.5) * 0.1, worldPos.y, worldPos.z + 0.5),
                new THREE.Vector3(
                    (i - 0.5) * 2,
                    1 + Math.random() * 0.5,
                    2 + Math.random()
                ),
                'shotgun'
            );
        }, i * 50);
    }
}

// ==================== 볼트 액션 재장전 (저격총) ====================
function setupBoltActionReload(animation) {
    const bolt = animation.components.bolt;
    
    animation.play = function() {
        if (this.isReloading) return;
        this.isReloading = true;
        this.progress = 0;
        
        const duration = this.duration;
        const startTime = performance.now();
        let shellEjected = false;
        let boltHandle = null;
        
        // 볼트 핸들 생성
        if (!bolt) {
            boltHandle = createBoltHandle(this.model);
        }
        
        const animate = () => {
            const elapsed = performance.now() - startTime;
            this.progress = Math.min(elapsed / duration, 1);
            
            if (this.progress < 1) {
                // 0-0.15: 볼트 뒤로 당기기
                if (this.progress < 0.15) {
                    const t = this.progress / 0.15;
                    const pullDistance = 0.2;
                    if (boltHandle) {
                        boltHandle.position.z = -pullDistance * t;
                    } else if (bolt) {
                        bolt.position.z = -pullDistance * t;
                    }
                }
                // 0.15-0.2: 탄피 배출
                else if (this.progress < 0.2 && !shellEjected) {
                    shellEjected = true;
                    ejectBoltActionShell(this.model);
                }
                // 0.2-0.5: 볼트 앞으로 밀기
                else if (this.progress < 0.5) {
                    const t = (this.progress - 0.2) / 0.3;
                    const pullDistance = 0.2;
                    if (boltHandle) {
                        boltHandle.position.z = -pullDistance * (1 - t);
                    } else if (bolt) {
                        bolt.position.z = -pullDistance * (1 - t);
                    }
                }
                // 0.5-1.0: 볼트 회전 및 고정
                else {
                    const t = (this.progress - 0.5) / 0.5;
                    if (boltHandle) {
                        boltHandle.rotation.z = Math.sin(t * Math.PI) * 0.3;
                    }
                }
                
                requestAnimationFrame(animate);
            } else {
                if (boltHandle && boltHandle.parent) {
                    boltHandle.parent.remove(boltHandle);
                }
                if (bolt) {
                    bolt.position.set(0, 0, 0);
                }
                this.isReloading = false;
                shellEjected = false;
            }
        };
        
        animate();
    };
}

// 볼트 핸들 생성
function createBoltHandle(weaponModel) {
    const handle = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.05, 0.15),
        new THREE.MeshStandardMaterial({ color: 0x333333 })
    );
    handle.position.set(0.12, 0.05, 0.2);
    handle.name = 'bolt_handle';
    weaponModel.add(handle);
    return handle;
}

// 볼트 액션 탄피 배출
function ejectBoltActionShell(weaponModel) {
    const worldPos = weaponModel.getWorldPosition(new THREE.Vector3());
    createShellEject(
        new THREE.Vector3(worldPos.x + 0.1, worldPos.y + 0.05, worldPos.z),
        new THREE.Vector3(3, 1, 0.5),
        'rifle'
    );
}

// ==================== 펌프 액션 재장전 ====================
function setupPumpReload(animation) {
    const pump = animation.components.pump;
    
    animation.play = function() {
        if (this.isReloading) return;
        this.isReloading = true;
        this.progress = 0;
        
        const duration = this.duration;
        const startTime = performance.now();
        let shellEjected = false;
        let pumpHandle = pump || findPumpHandle(this.model);
        
        if (!pumpHandle) {
            pumpHandle = createPumpHandle(this.model);
        }
        
        const startZ = pumpHandle.position.z;
        
        const animate = () => {
            const elapsed = performance.now() - startTime;
            this.progress = Math.min(elapsed / duration, 1);
            
            if (this.progress < 1) {
                // 0-0.4: 펌프 뒤로 당기기
                if (this.progress < 0.4) {
                    const t = this.progress / 0.4;
                    const pullDistance = 0.15;
                    pumpHandle.position.z = startZ - pullDistance * t;
                }
                // 0.4-0.45: 탄피 배출
                else if (this.progress < 0.45 && !shellEjected) {
                    shellEjected = true;
                    ejectPumpShell(this.model);
                }
                // 0.45-0.85: 펌프 앞으로 밀기
                else if (this.progress < 0.85) {
                    const t = (this.progress - 0.45) / 0.4;
                    const pullDistance = 0.15;
                    pumpHandle.position.z = startZ - pullDistance * (1 - t);
                }
                // 0.85-1.0: 펌프 고정
                else {
                    pumpHandle.position.z = startZ;
                }
                
                requestAnimationFrame(animate);
            } else {
                pumpHandle.position.z = startZ;
                this.isReloading = false;
                shellEjected = false;
            }
        };
        
        animate();
    };
}

function findPumpHandle(model) {
    return model.children.find(c => 
        c.position.z > 0.3 && c.position.z < 0.7 && c.userData.isPump
    );
}

function createPumpHandle(model) {
    const handle = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, 0.08, 0.3),
        new THREE.MeshStandardMaterial({ color: 0x2a2a2a })
    );
    handle.position.set(0, 0, 0.5);
    handle.name = 'pump_handle';
    model.add(handle);
    return handle;
}

function ejectPumpShell(weaponModel) {
    const worldPos = weaponModel.getWorldPosition(new THREE.Vector3());
    createShellEject(
        new THREE.Vector3(worldPos.x, worldPos.y, worldPos.z + 0.4),
        new THREE.Vector3(0, 1.5, 2),
        'shotgun'
    );
}

// ==================== 불펍식 재장전 ====================
function setupBullpupReload(animation) {
    // 불펍식은 탄창을 뒤에서 교환
    setupMagazineReload(animation);
    animation.play = function() {
        // 탄창 위치를 뒤로 이동
        const mag = this.components.magazine;
        if (mag) {
            const originalZ = mag.position.z;
            mag.position.z -= 0.3; // 뒤로
            setupMagazineReload(animation);
            animation.play.call(this);
            mag.position.z = originalZ;
        }
    };
}

// ==================== 드럼 탄창 재장전 ====================
function setupDrumReload(animation) {
    // 드럼 탄창은 더 큰 움직임
    setupMagazineReload(animation);
    animation.play = function() {
        const mag = this.components.magazine;
        if (mag) {
            // 드럼 탄창은 더 무겁고 느리게
            this.duration *= 1.5;
            setupMagazineReload(animation);
            animation.play.call(this);
        }
    };
}

// ==================== 탄피 배출 시스템 ====================
function createShellEject(position, velocity, type = 'standard') {
    // scene이 전역에 있는지 확인
    if (typeof scene === 'undefined') {
        console.warn('Scene이 정의되지 않음. 탄피 배출을 위해 scene을 전역으로 설정하세요.');
        return;
    }
    
    // 기본 탄피 생성
    const shellGeometry = new THREE.CylinderGeometry(0.015, 0.015, 0.06, 8);
    let shellMaterial;
    
    switch(type) {
        case 'revolver':
            shellMaterial = new THREE.MeshStandardMaterial({
                color: 0xd4a574,
                metalness: 0.9,
                roughness: 0.3
            });
            break;
        case 'shotgun':
            shellGeometry.parameters.radiusTop = 0.025;
            shellGeometry.parameters.radiusBottom = 0.025;
            shellGeometry.parameters.height = 0.08;
            shellMaterial = new THREE.MeshStandardMaterial({
                color: 0xff6600,
                metalness: 0.7,
                roughness: 0.4
            });
            break;
        case 'rifle':
            shellMaterial = new THREE.MeshStandardMaterial({
                color: 0xffaa00,
                metalness: 0.9,
                roughness: 0.2
            });
            break;
        default:
            shellMaterial = new THREE.MeshStandardMaterial({
                color: 0xffaa00,
                metalness: 0.9,
                roughness: 0.2
            });
    }
    
    const shell = new THREE.Mesh(shellGeometry, shellMaterial);
    shell.position.copy(position);
    shell.rotation.x = Math.PI / 2;
    
    // 무작위 회전
    shell.rotation.y = Math.random() * Math.PI * 2;
    shell.rotation.z = Math.random() * Math.PI * 2;
    
    // scene 가져오기 (전역 또는 window에서)
    const currentScene = typeof scene !== 'undefined' ? scene : 
                         (typeof window !== 'undefined' && window.scene) ? window.scene : null;
    
    if (!currentScene) {
        console.warn('Scene을 찾을 수 없음. 탄피 배출 스킵.');
        return;
    }
    
    currentScene.add(shell);
    
    // 물리 적용
    const vel = velocity.clone();
    const angularVel = new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10
    );
    
    let life = 2; // 2초 수명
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
            vel.multiplyScalar(Math.pow(0.98, deltaTime * 60));
            angularVel.multiplyScalar(Math.pow(0.95, deltaTime * 60));
            
            // 바닥 충돌
            if (shell.position.y < 0.1) {
                shell.position.y = 0.1;
                vel.y *= -0.5; // 반발
                vel.x *= 0.7;
                vel.z *= 0.7;
            }
            
            // 페이드 아웃
            const alpha = Math.min(life / 0.5, 1);
            shellMaterial.opacity = alpha;
            shellMaterial.transparent = alpha < 1;
            
            requestAnimationFrame(update);
        } else {
            // 제거
            const parentScene = typeof scene !== 'undefined' ? scene : 
                               (typeof window !== 'undefined' && window.scene) ? window.scene : null;
            if (shell.parent) {
                shell.parent.remove(shell);
            } else if (parentScene) {
                parentScene.remove(shell);
            }
            shellGeometry.dispose();
            shellMaterial.dispose();
        }
    };
    
    update();
}

// 전역으로 내보내기
window.createReloadAnimation = createReloadAnimation;
window.reloadAnimations = reloadAnimations;
window.createShellEject = createShellEject;

