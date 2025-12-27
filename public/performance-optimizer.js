// ==================== 성능 최적화 시스템 (6배 고품질) ====================
// LOD, 오클루전 컬링, 프러스텀 컬링, 배칭

class PerformanceOptimizer {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        
        this.lodObjects = new Map();
        this.culledObjects = new Set();
        this.frustumCulled = new Set();
        this.batchedMeshes = [];
        
        this.frameCount = 0;
        this.lastOptimizationTime = 0;
        this.optimizationInterval = 1000; // 1초마다 최적화
        
        this.init();
    }
    
    init() {
        // 프러스텀 생성
        this.frustum = new THREE.Frustum();
        this.cameraMatrix = new THREE.Matrix4();
        
        console.log('성능 최적화 시스템 초기화 완료');
    }
    
    // LOD (Level of Detail) 시스템
    createLODObject(mesh, lodLevels = []) {
        const lod = new THREE.LOD();
        
        lodLevels.forEach((level, index) => {
            lod.addLevel(level.mesh, level.distance);
        });
        
        // 원본 메쉬도 추가
        lod.addLevel(mesh, 0);
        
        this.lodObjects.set(mesh.uuid, lod);
        return lod;
    }
    
    // LOD 업데이트
    updateLOD() {
        this.lodObjects.forEach((lod, uuid) => {
            const distance = this.camera.position.distanceTo(lod.position);
            lod.update(this.camera);
        });
    }
    
    // 프러스텀 컬링
    updateFrustumCulling() {
        this.cameraMatrix.multiplyMatrices(
            this.camera.projectionMatrix,
            this.camera.matrixWorldInverse
        );
        this.frustum.setFromProjectionMatrix(this.cameraMatrix);
        
        this.scene.traverse((object) => {
            if (!object.isMesh || !object.visible) return;
            
            // 바운딩 박스 체크
            if (object.geometry && object.geometry.boundingBox) {
                const box = object.geometry.boundingBox.clone();
                box.applyMatrix4(object.matrixWorld);
                
                if (this.frustum.intersectsBox(box)) {
                    this.frustumCulled.delete(object.uuid);
                    object.visible = true;
                } else {
                    this.frustumCulled.add(object.uuid);
                    object.visible = false;
                }
            }
        });
    }
    
    // 오클루전 컬링 (간단한 버전)
    updateOcclusionCulling() {
        // 더 복잡한 구현 가능 (depth buffer 기반 등)
        // 현재는 거리 기반 간단한 컬링
        const maxRenderDistance = 200;
        
        this.scene.traverse((object) => {
            if (!object.isMesh || !object.userData.occludable) return;
            
            const distance = this.camera.position.distanceTo(object.position);
            
            if (distance > maxRenderDistance) {
                this.culledObjects.add(object.uuid);
                object.visible = false;
            } else {
                this.culledObjects.delete(object.uuid);
                if (!this.frustumCulled.has(object.uuid)) {
                    object.visible = true;
                }
            }
        });
    }
    
    // 메쉬 배칭 (같은 재질의 메쉬 결합)
    batchMeshes(meshes) {
        const materialGroups = new Map();
        
        meshes.forEach(mesh => {
            const materialId = mesh.material.uuid;
            if (!materialGroups.has(materialId)) {
                materialGroups.set(materialId, []);
            }
            materialGroups.get(materialId).push(mesh);
        });
        
        materialGroups.forEach((group, materialId) => {
            if (group.length > 1) {
                // 여러 메쉬를 하나로 결합
                const mergedGeometry = new THREE.BufferGeometry();
                
                group.forEach((mesh, index) => {
                    if (index === 0) {
                        mergedGeometry.copy(mesh.geometry);
                        mergedGeometry.applyMatrix4(mesh.matrixWorld);
                    } else {
                        const geometry = mesh.geometry.clone();
                        geometry.applyMatrix4(mesh.matrixWorld);
                        mergedGeometry.merge(geometry);
                    }
                });
                
                const batchedMesh = new THREE.Mesh(
                    mergedGeometry,
                    group[0].material
                );
                
                this.batchedMeshes.push(batchedMesh);
                this.scene.add(batchedMesh);
                
                // 원본 메쉬 숨기기
                group.forEach(mesh => {
                    mesh.visible = false;
                });
            }
        });
    }
    
    // 그림자 최적화
    optimizeShadows() {
        const shadowCasters = [];
        
        this.scene.traverse((object) => {
            if (object.isMesh && object.castShadow) {
                const distance = this.camera.position.distanceTo(object.position);
                shadowCasters.push({ object, distance });
            }
        });
        
        // 거리순 정렬
        shadowCasters.sort((a, b) => a.distance - b.distance);
        
        // 가까운 객체만 그림자 캐스팅
        const maxShadowCasters = 20;
        shadowCasters.forEach((item, index) => {
            item.object.castShadow = index < maxShadowCasters;
        });
    }
    
    // 업데이트
    update() {
        this.frameCount++;
        const now = Date.now();
        
        // 매 프레임
        this.updateFrustumCulling();
        this.updateLOD();
        
        // 주기적 최적화
        if (now - this.lastOptimizationTime > this.optimizationInterval) {
            this.updateOcclusionCulling();
            this.optimizeShadows();
            this.lastOptimizationTime = now;
        }
    }
    
    // 통계
    getStats() {
        return {
            lodObjects: this.lodObjects.size,
            culledObjects: this.culledObjects.size,
            frustumCulled: this.frustumCulled.size,
            batchedMeshes: this.batchedMeshes.length,
            frameCount: this.frameCount
        };
    }
}

window.PerformanceOptimizer = PerformanceOptimizer;


