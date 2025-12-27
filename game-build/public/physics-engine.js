// ==================== 고급 물리 엔진 시스템 ====================
// 정확한 충돌 감지, 물리 시뮬레이션, 고급 이동 시스템

class PhysicsEngine {
    constructor() {
        this.world = null;
        this.timeStep = 1 / 60;
        this.maxSubSteps = 3;
        this.gravity = -20;
        this.objects = new Map();
        this.rigidBodies = new Map();
        this.staticBodies = new Map();
        this.colliders = [];
        this.raycaster = new THREE.Raycaster();
        
        // 물리 설정
        this.friction = 0.8;
        this.restitution = 0.3; // 반발 계수
        this.airResistance = 0.98;
        
        // 성능 최적화
        this.spatialGrid = new Map();
        this.gridCellSize = 10;
        
        console.log('고급 물리 엔진 초기화 완료');
    }
    
    // 물리 세계 초기화
    init() {
        this.initSpatialGrid();
    }
    
    // 공간 분할 그리드 초기화 (성능 최적화)
    initSpatialGrid() {
        this.spatialGrid.clear();
    }
    
    // 그리드 키 생성
    getGridKey(x, z) {
        const gridX = Math.floor(x / this.gridCellSize);
        const gridZ = Math.floor(z / this.gridCellSize);
        return `${gridX},${gridZ}`;
    }
    
    // 그리드에 객체 추가
    addToGrid(object) {
        if (!object.userData.position) return;
        const key = this.getGridKey(object.userData.position.x, object.userData.position.z);
        if (!this.spatialGrid.has(key)) {
            this.spatialGrid.set(key, []);
        }
        this.spatialGrid.get(key).push(object);
    }
    
    // 그리드에서 객체 제거
    removeFromGrid(object) {
        if (!object.userData.position) return;
        const key = this.getGridKey(object.userData.position.x, object.userData.position.z);
        if (this.spatialGrid.has(key)) {
            const cell = this.spatialGrid.get(key);
            const index = cell.indexOf(object);
            if (index > -1) {
                cell.splice(index, 1);
            }
        }
    }
    
    // ==================== Rigid Body 시스템 ====================
    createRigidBody(mesh, options = {}) {
        const body = {
            mesh: mesh,
            type: options.type || 'dynamic', // dynamic, kinematic, static
            mass: options.mass || 1,
            velocity: new THREE.Vector3(
                options.velocity?.x || 0,
                options.velocity?.y || 0,
                options.velocity?.z || 0
            ),
            acceleration: new THREE.Vector3(0, 0, 0),
            angularVelocity: new THREE.Vector3(0, 0, 0),
            force: new THREE.Vector3(0, 0, 0),
            torque: new THREE.Vector3(0, 0, 0),
            friction: options.friction || this.friction,
            restitution: options.restitution || this.restitution,
            airResistance: options.airResistance || this.airResistance,
            onGround: false,
            canJump: false,
            userData: options.userData || {}
        };
        
        // 메쉬에 물리 데이터 연결
        mesh.userData.physicsBody = body;
        mesh.userData.physicsId = Date.now() + Math.random();
        body.physicsId = mesh.userData.physicsId;
        
        // 바운딩 박스 계산
        this.updateBoundingBox(body);
        
        this.rigidBodies.set(body.physicsId, body);
        this.addToGrid(body);
        
        return body;
    }
    
    // 정적 바디 생성 (벽, 바닥 등)
    createStaticBody(mesh, options = {}) {
        const body = this.createRigidBody(mesh, { ...options, type: 'static', mass: 0 });
        this.staticBodies.set(body.physicsId, body);
        return body;
    }
    
    // 바운딩 박스 업데이트
    updateBoundingBox(body) {
        if (!body.mesh) return;
        
        body.mesh.geometry.computeBoundingBox();
        const box = body.mesh.geometry.boundingBox;
        
        body.boundingBox = {
            min: box.min.clone(),
            max: box.max.clone(),
            size: box.max.clone().sub(box.min),
            center: box.getCenter(new THREE.Vector3())
        };
        
        // 월드 좌표로 변환
        const worldMin = body.boundingBox.min.clone();
        const worldMax = body.boundingBox.max.clone();
        worldMin.add(body.mesh.position);
        worldMax.add(body.mesh.position);
        
        body.worldBoundingBox = {
            min: worldMin,
            max: worldMax,
            center: worldMin.clone().add(worldMax).multiplyScalar(0.5)
        };
    }
    
    // ==================== 충돌 감지 ====================
    
    // AABB (Axis-Aligned Bounding Box) 충돌
    checkAABBCollision(box1, box2) {
        return (
            box1.min.x <= box2.max.x && box1.max.x >= box2.min.x &&
            box1.min.y <= box2.max.y && box1.max.y >= box2.min.y &&
            box1.min.z <= box2.max.z && box1.max.z >= box2.min.z
        );
    }
    
    // 구체 충돌
    checkSphereCollision(pos1, radius1, pos2, radius2) {
        const dx = pos1.x - pos2.x;
        const dy = pos1.y - pos2.y;
        const dz = pos1.z - pos2.z;
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
        return distance < (radius1 + radius2);
    }
    
    // 캡슐 충돌 (플레이어용)
    checkCapsuleCollision(pos1, radius1, height1, pos2, radius2, height2) {
        const dx = pos1.x - pos2.x;
        const dy = Math.max(
            pos1.y - height1 / 2,
            Math.min(pos1.y + height1 / 2, pos2.y)
        ) - Math.max(
            pos2.y - height2 / 2,
            Math.min(pos2.y + height2 / 2, pos1.y)
        );
        const dz = pos1.z - pos2.z;
        const horizontalDist = Math.sqrt(dx * dx + dz * dz);
        return horizontalDist < (radius1 + radius2) && Math.abs(dy) < (height1 / 2 + height2 / 2);
    }
    
    // 레이캐스팅 (광선 충돌 감지)
    raycast(origin, direction, maxDistance = 1000, excludeBodies = []) {
        this.raycaster.set(origin, direction);
        const excludeIds = new Set(excludeBodies.map(b => b.physicsId));
        
        const hits = [];
        
        // 정적 바디 체크
        for (const body of this.staticBodies.values()) {
            if (excludeIds.has(body.physicsId) || !body.mesh) continue;
            
            const intersects = this.raycaster.intersectObject(body.mesh);
            if (intersects.length > 0) {
                const hit = intersects[0];
                if (hit.distance <= maxDistance) {
                    hits.push({
                        body: body,
                        point: hit.point,
                        distance: hit.distance,
                        normal: hit.face.normal.clone().transformDirection(body.mesh.matrixWorld)
                    });
                }
            }
        }
        
        // 동적 바디 체크
        for (const body of this.rigidBodies.values()) {
            if (body.type === 'static' || excludeIds.has(body.physicsId) || !body.mesh) continue;
            
            const intersects = this.raycaster.intersectObject(body.mesh);
            if (intersects.length > 0) {
                const hit = intersects[0];
                if (hit.distance <= maxDistance) {
                    hits.push({
                        body: body,
                        point: hit.point,
                        distance: hit.distance,
                        normal: hit.face.normal.clone().transformDirection(body.mesh.matrixWorld)
                    });
                }
            }
        }
        
        // 거리순 정렬
        hits.sort((a, b) => a.distance - b.distance);
        
        return hits.length > 0 ? hits[0] : null;
    }
    
    // 지면 레이캐스트
    groundRaycast(position, maxDistance = 5) {
        const origin = position.clone();
        origin.y += 0.1;
        const direction = new THREE.Vector3(0, -1, 0);
        
        // 바닥 평면 직접 체크 (y = 0)
        if (position.y <= maxDistance) {
            return {
                body: null,
                point: new THREE.Vector3(position.x, 0, position.z),
                distance: position.y,
                normal: new THREE.Vector3(0, 1, 0)
            };
        }
        
        return this.raycast(origin, direction, maxDistance);
    }
    
    // ==================== 충돌 응답 ====================
    
    // 충돌 응답 계산 (반발 + 마찰)
    resolveCollision(body1, body2, normal, depth) {
        // 상대 속도
        const relativeVelocity = body1.velocity.clone().sub(body2.velocity);
        const velocityAlongNormal = relativeVelocity.dot(normal);
        
        // 이미 분리 중이면 무시
        if (velocityAlongNormal > 0) return;
        
        // 반발 계수
        const restitution = Math.min(body1.restitution, body2.restitution);
        
        // 충돌 임펄스
        const j = -(1 + restitution) * velocityAlongNormal;
        
        // 질량 고려 (무한 질량 = 0 역수)
        const invMass1 = body1.type === 'static' ? 0 : 1 / body1.mass;
        const invMass2 = body2.type === 'static' ? 0 : 1 / body2.mass;
        const totalInvMass = invMass1 + invMass2;
        
        if (totalInvMass === 0) return;
        
        const impulse = j / totalInvMass;
        const impulseVector = normal.clone().multiplyScalar(impulse);
        
        // 속도 업데이트
        if (body1.type !== 'static') {
            body1.velocity.add(impulseVector.clone().multiplyScalar(invMass1 * body1.mass));
        }
        if (body2.type !== 'static') {
            body2.velocity.sub(impulseVector.clone().multiplyScalar(invMass2 * body2.mass));
        }
        
        // 위치 교정 (penetration correction)
        const correctionPercent = 0.2;
        const correctionSlop = 0.01;
        const correction = Math.max(depth - correctionSlop, 0) / totalInvMass * correctionPercent;
        const correctionVector = normal.clone().multiplyScalar(correction);
        
        if (body1.type !== 'static') {
            body1.mesh.position.sub(correctionVector.clone().multiplyScalar(invMass1 * body1.mass));
        }
        if (body2.type !== 'static') {
            body2.mesh.position.add(correctionVector.clone().multiplyScalar(invMass2 * body2.mass));
        }
        
        // 마찰 적용
        this.applyFriction(body1, body2, normal);
    }
    
    // 마찰 적용
    applyFriction(body1, body2, normal) {
        const relativeVelocity = body1.velocity.clone().sub(body2.velocity);
        const tangent = relativeVelocity.clone().sub(
            normal.clone().multiplyScalar(relativeVelocity.dot(normal))
        );
        
        if (tangent.length() < 0.001) return;
        
        tangent.normalize();
        const frictionMagnitude = relativeVelocity.dot(tangent) * Math.min(body1.friction, body2.friction);
        
        const frictionImpulse = tangent.clone().multiplyScalar(-frictionMagnitude);
        
        const invMass1 = body1.type === 'static' ? 0 : 1 / body1.mass;
        const invMass2 = body2.type === 'static' ? 0 : 1 / body2.mass;
        const totalInvMass = invMass1 + invMass2;
        
        if (totalInvMass === 0) return;
        
        if (body1.type !== 'static') {
            body1.velocity.add(frictionImpulse.clone().multiplyScalar(invMass1 * body1.mass / totalInvMass));
        }
        if (body2.type !== 'static') {
            body2.velocity.sub(frictionImpulse.clone().multiplyScalar(invMass2 * body2.mass / totalInvMass));
        }
    }
    
    // ==================== 물리 업데이트 ====================
    
    update(deltaTime) {
        const dt = Math.min(deltaTime, 0.1); // 최대 델타타임 제한
        
        // 중력 및 힘 적용
        for (const body of this.rigidBodies.values()) {
            if (body.type === 'static') continue;
            
            // 중력
            if (body.mass > 0) {
                body.acceleration.y = this.gravity;
            }
            
            // 힘 적용
            body.velocity.add(body.acceleration.clone().multiplyScalar(dt));
            body.velocity.add(body.force.clone().multiplyScalar(dt / body.mass));
            
            // 공기 저항
            body.velocity.multiplyScalar(Math.pow(body.airResistance, dt * 60));
            
            // 각속도 적용
            if (body.angularVelocity.length() > 0) {
                body.mesh.rotation.x += body.angularVelocity.x * dt;
                body.mesh.rotation.y += body.angularVelocity.y * dt;
                body.mesh.rotation.z += body.angularVelocity.z * dt;
                
                // 각속도 감쇠
                body.angularVelocity.multiplyScalar(0.95);
            }
            
            // 위치 업데이트
            const movement = body.velocity.clone().multiplyScalar(dt);
            body.mesh.position.add(movement);
            
            // 바운딩 박스 업데이트
            this.updateBoundingBox(body);
            
            // 힘 초기화
            body.force.set(0, 0, 0);
            body.torque.set(0, 0, 0);
            body.acceleration.set(0, 0, 0);
            
            // 지면 감지
            const groundHit = this.groundRaycast(body.mesh.position, 2);
            if (groundHit && body.velocity.y <= 0) {
                const groundY = groundHit.point.y;
                if (body.mesh.position.y <= groundY + 1.8) {
                    body.mesh.position.y = groundY + 1.8;
                    if (body.velocity.y < 0) {
                        body.velocity.y = 0;
                    }
                    body.onGround = true;
                    body.canJump = true;
                } else {
                    body.onGround = false;
                }
            } else {
                body.onGround = false;
                if (body.velocity.y > 0) {
                    body.canJump = false;
                }
            }
        }
        
        // 충돌 감지 및 응답
        this.detectCollisions();
    }
    
    // 충돌 감지
    detectCollisions() {
        const bodies = Array.from(this.rigidBodies.values());
        
        for (let i = 0; i < bodies.length; i++) {
            for (let j = i + 1; j < bodies.length; j++) {
                const body1 = bodies[i];
                const body2 = bodies[j];
                
                // 정적-정적 충돌 무시
                if (body1.type === 'static' && body2.type === 'static') continue;
                
                // 바운딩 박스 충돌 체크
                if (!body1.worldBoundingBox || !body2.worldBoundingBox) continue;
                
                if (this.checkAABBCollision(body1.worldBoundingBox, body2.worldBoundingBox)) {
                    // 간단한 충돌 응답 (더 정확한 방법으로 개선 가능)
                    const normal = body1.worldBoundingBox.center.clone()
                        .sub(body2.worldBoundingBox.center).normalize();
                    
                    const depth = this.calculatePenetrationDepth(body1, body2, normal);
                    if (depth > 0) {
                        this.resolveCollision(body1, body2, normal, depth);
                    }
                }
            }
        }
    }
    
    // 침투 깊이 계산
    calculatePenetrationDepth(body1, body2, normal) {
        if (!body1.worldBoundingBox || !body2.worldBoundingBox) return 0;
        
        const center1 = body1.worldBoundingBox.center;
        const center2 = body2.worldBoundingBox.center;
        const direction = center1.clone().sub(center2);
        
        const overlapX = (body1.worldBoundingBox.size.x + body2.worldBoundingBox.size.x) / 2 - Math.abs(direction.x);
        const overlapY = (body1.worldBoundingBox.size.y + body2.worldBoundingBox.size.y) / 2 - Math.abs(direction.y);
        const overlapZ = (body1.worldBoundingBox.size.z + body2.worldBoundingBox.size.z) / 2 - Math.abs(direction.z);
        
        return Math.min(overlapX, overlapY, overlapZ);
    }
    
    // 힘 적용
    applyForce(body, force) {
        if (body.type === 'static') return;
        body.force.add(force);
    }
    
    // 임펄스 적용
    applyImpulse(body, impulse) {
        if (body.type === 'static') return;
        body.velocity.add(impulse.clone().divideScalar(body.mass));
    }
    
    // 속도 설정
    setVelocity(body, velocity) {
        if (body.type === 'static') return;
        body.velocity.copy(velocity);
    }
    
    // ==================== 유틸리티 ====================
    
    // 바디 제거
    removeBody(body) {
        if (body.physicsId) {
            this.removeFromGrid(body);
            this.rigidBodies.delete(body.physicsId);
            this.staticBodies.delete(body.physicsId);
        }
    }
    
    // 모든 바디 제거
    clear() {
        this.rigidBodies.clear();
        this.staticBodies.clear();
        this.spatialGrid.clear();
    }
    
    // 중력 설정
    setGravity(gravity) {
        this.gravity = gravity;
    }
}

// 전역 물리 엔진 인스턴스
window.PhysicsEngine = PhysicsEngine;
window.physicsEngine = new PhysicsEngine();

