// ==================== 멀티플레이어 네트워크 최적화 ====================

// 네트워크 업데이트 최적화
const NetworkOptimization = {
    // 중요도 기반 업데이트
    importanceBasedUpdate: {
        enabled: true,
        updateRates: {
            high: 30,    // 30Hz - 가까운 플레이어
            medium: 20,  // 20Hz - 중간 거리
            low: 10      // 10Hz - 먼 거리
        },
        distanceThresholds: {
            high: 30,
            medium: 60
        }
    },
    
    // 패킷 압축
    compression: {
        enabled: true,
        precision: 2 // 소수점 2자리까지만
    },
    
    // 보간 최적화
    interpolation: {
        enabled: true,
        delay: 100, // ms
        maxExtrapolation: 200 // ms
    },
    
    // 스냅샷 시스템
    snapshot: {
        enabled: true,
        rate: 20 // 20Hz
    }
};

// 위치 데이터 압축
function compressPosition(position) {
    return {
        x: Math.round(position.x * 100) / 100,
        y: Math.round(position.y * 100) / 100,
        z: Math.round(position.z * 100) / 100
    };
}

// 중요도 기반 업데이트 빈도 결정
function getUpdateRateForPlayer(playerId, myPosition) {
    if (!myPosition || !players[playerId] || !players[playerId].mesh) {
        return NetworkOptimization.importanceBasedUpdate.updateRates.medium;
    }
    
    const playerPos = players[playerId].mesh.position;
    const distance = myPosition.distanceTo(playerPos);
    
    if (distance < NetworkOptimization.importanceBasedUpdate.distanceThresholds.high) {
        return NetworkOptimization.importanceBasedUpdate.updateRates.high;
    } else if (distance < NetworkOptimization.importanceBasedUpdate.distanceThresholds.medium) {
        return NetworkOptimization.importanceBasedUpdate.updateRates.medium;
    } else {
        return NetworkOptimization.importanceBasedUpdate.updateRates.low;
    }
}

// 플레이어 업데이트 스케줄러
const PlayerUpdateScheduler = {
    schedules: {}, // playerId -> {rate, lastUpdate, nextUpdate}
    
    schedule(playerId, rate) {
        const now = Date.now();
        if (!this.schedules[playerId]) {
            this.schedules[playerId] = {
                rate: rate,
                lastUpdate: now,
                nextUpdate: now + (1000 / rate)
            };
        } else {
            this.schedules[playerId].rate = rate;
            this.schedules[playerId].nextUpdate = now + (1000 / rate);
        }
    },
    
    shouldUpdate(playerId) {
        const schedule = this.schedules[playerId];
        if (!schedule) return true;
        
        const now = Date.now();
        if (now >= schedule.nextUpdate) {
            schedule.lastUpdate = now;
            schedule.nextUpdate = now + (1000 / schedule.rate);
            return true;
        }
        return false;
    },
    
    remove(playerId) {
        delete this.schedules[playerId];
    }
};

// 향상된 플레이어 업데이트 (중요도 기반)
function updateOtherPlayersOptimized(deltaTime) {
    if (!camera) return;
    
    const myPosition = camera.position;
    Object.keys(players).forEach(playerId => {
        if (playerId === myPlayerId) return;
        
        const player = players[playerId];
        if (!player || !player.mesh) return;
        
        // 중요도 기반 업데이트 빈도 결정
        if (NetworkOptimization.importanceBasedUpdate.enabled) {
            const rate = getUpdateRateForPlayer(playerId, myPosition);
            PlayerUpdateScheduler.schedule(playerId, rate);
            
            if (!PlayerUpdateScheduler.shouldUpdate(playerId)) {
                // 스킵 - 보간만 사용
                interpolatePlayer(playerId, deltaTime);
                return;
            }
        }
        
        // 향상된 인터폴레이션 사용
        if (typeof interpolatePlayer === 'function') {
            interpolatePlayer(playerId, deltaTime);
        } else {
            // 폴백: 기본 업데이트
            if (player.targetPosition) {
                const lerpFactor = 0.2;
                player.mesh.position.lerp(player.targetPosition, lerpFactor);
                player.mesh.rotation.y = THREE.MathUtils.lerp(
                    player.mesh.rotation.y,
                    player.targetRotation,
                    lerpFactor
                );
            }
        }
        
        // 애니메이션 업데이트
        if (player.lastPosition) {
            const velocity = player.mesh.position.distanceTo(player.lastPosition) / deltaTime;
            if (velocity > 0.1) {
                player.mesh.rotation.z = Math.sin(Date.now() * 0.01) * 0.1;
            } else {
                player.mesh.rotation.z = 0;
            }
        }
        player.lastPosition = player.mesh.position.clone();
    });
}

// 플레이어 제거 시 스케줄러 정리
function removePlayerOptimized(playerId) {
    PlayerUpdateScheduler.remove(playerId);
}

// 전역으로 노출
if (typeof window !== 'undefined') {
    window.NetworkOptimization = NetworkOptimization;
    window.updateOtherPlayersOptimized = updateOtherPlayersOptimized;
    window.removePlayerOptimized = removePlayerOptimized;
    window.compressPosition = compressPosition;
    window.PlayerUpdateScheduler = PlayerUpdateScheduler;
}

