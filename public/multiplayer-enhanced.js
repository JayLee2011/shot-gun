// ==================== 향상된 멀티플레이어 네트워크 시스템 ====================

// 네트워크 상태 추적
const NetworkState = {
    ping: 0,
    latency: 0,
    packetLoss: 0,
    jitter: 0,
    lastPingTime: 0,
    pingHistory: [],
    serverTimeOffset: 0,
    isConnected: false,
    reconnectAttempts: 0,
    maxReconnectAttempts: 5
};

// 클라이언트 사이드 예측 상태
const ClientPrediction = {
    positionHistory: [],
    maxHistorySize: 60, // 1초간 (60fps)
    predictedPosition: null,
    predictedRotation: null,
    lastServerPosition: null,
    lastServerRotation: null
};

// 다른 플레이어 인터폴레이션 상태
const PlayerInterpolation = {
    buffers: {}, // playerId -> {positions: [], rotations: [], timestamps: []}
    bufferSize: 3,
    interpolationDelay: 100 // ms
};

// ==================== 핑 측정 ====================
function measurePing() {
    if (!socket || !socket.connected) return;
    
    const pingTime = Date.now();
    NetworkState.lastPingTime = pingTime;
    
    socket.emit('ping', pingTime, (serverTime) => {
        const now = Date.now();
        const roundTrip = now - pingTime;
        const latency = roundTrip / 2;
        
        NetworkState.ping = roundTrip;
        NetworkState.latency = latency;
        NetworkState.serverTimeOffset = serverTime - now + latency;
        
        // 핑 히스토리 업데이트
        NetworkState.pingHistory.push(roundTrip);
        if (NetworkState.pingHistory.length > 20) {
            NetworkState.pingHistory.shift();
        }
        
        // 지터 계산 (핑 변동성)
        if (NetworkState.pingHistory.length > 1) {
            const avg = NetworkState.pingHistory.reduce((a, b) => a + b) / NetworkState.pingHistory.length;
            const variance = NetworkState.pingHistory.reduce((sum, ping) => {
                return sum + Math.pow(ping - avg, 2);
            }, 0) / NetworkState.pingHistory.length;
            NetworkState.jitter = Math.sqrt(variance);
        }
        
        // 패킷 손실 추정 (간단한 방법)
        if (NetworkState.pingHistory.length > 5) {
            const recentPings = NetworkState.pingHistory.slice(-5);
            const avgRecent = recentPings.reduce((a, b) => a + b) / recentPings.length;
            const maxPing = Math.max(...NetworkState.pingHistory);
            NetworkState.packetLoss = Math.max(0, (maxPing - avgRecent) / maxPing * 100);
        }
    });
}

// ==================== 클라이언트 사이드 예측 ====================
function savePredictionState() {
    if (!camera) return;
    
    const state = {
        position: camera.position.clone(),
        rotation: camera.quaternion.clone(),
        timestamp: Date.now()
    };
    
    ClientPrediction.positionHistory.push(state);
    if (ClientPrediction.positionHistory.length > ClientPrediction.maxHistorySize) {
        ClientPrediction.positionHistory.shift();
    }
}

function applyServerCorrection(serverPosition, serverRotation) {
    if (!camera) return;
    
    // 서버 위치와 예측 위치 차이 계산
    const predictedPos = ClientPrediction.predictedPosition || camera.position;
    const error = serverPosition.distanceTo(predictedPos);
    
    // 오차가 크면 즉시 수정 (텔레포트 방지)
    if (error > 2.0) {
        camera.position.copy(serverPosition);
        ClientPrediction.predictedPosition = serverPosition.clone();
    } else if (error > 0.1) {
        // 작은 오차는 부드럽게 보정
        camera.position.lerp(serverPosition, 0.3);
    }
    
    // 회전 보정
    if (serverRotation) {
        const currentY = camera.quaternion.y;
        const targetY = serverRotation;
        const diff = targetY - currentY;
        
        if (Math.abs(diff) > 0.1) {
            camera.quaternion.y = THREE.MathUtils.lerp(currentY, targetY, 0.3);
        }
    }
    
    ClientPrediction.lastServerPosition = serverPosition.clone();
    ClientPrediction.lastServerRotation = serverRotation;
}

// ==================== 향상된 플레이어 인터폴레이션 ====================
function addPlayerUpdate(playerId, position, rotation, timestamp) {
    if (!PlayerInterpolation.buffers[playerId]) {
        PlayerInterpolation.buffers[playerId] = {
            positions: [],
            rotations: [],
            timestamps: []
        };
    }
    
    const buffer = PlayerInterpolation.buffers[playerId];
    
    // 새 업데이트 추가
    buffer.positions.push(position.clone());
    buffer.rotations.push(rotation);
    buffer.timestamps.push(timestamp || Date.now());
    
    // 버퍼 크기 제한
    if (buffer.positions.length > PlayerInterpolation.bufferSize) {
        buffer.positions.shift();
        buffer.rotations.shift();
        buffer.timestamps.shift();
    }
}

function interpolatePlayer(playerId, deltaTime) {
    const buffer = PlayerInterpolation.buffers[playerId];
    if (!buffer || buffer.positions.length < 2) return;
    
    const player = players[playerId];
    if (!player || !player.mesh) return;
    
    // 현재 시간 (인터폴레이션 지연 고려)
    const currentTime = Date.now() - PlayerInterpolation.interpolationDelay;
    
    // 두 개의 가장 가까운 타임스탬프 찾기
    let index1 = -1, index2 = -1;
    for (let i = 0; i < buffer.timestamps.length - 1; i++) {
        if (buffer.timestamps[i] <= currentTime && buffer.timestamps[i + 1] >= currentTime) {
            index1 = i;
            index2 = i + 1;
            break;
        }
    }
    
    // 타임스탬프가 범위를 벗어나면 가장 최근 것 사용
    if (index1 === -1) {
        index1 = buffer.timestamps.length - 2;
        index2 = buffer.timestamps.length - 1;
    }
    
    if (index1 < 0 || index2 >= buffer.positions.length) return;
    
    const t1 = buffer.timestamps[index1];
    const t2 = buffer.timestamps[index2];
    const t = (currentTime - t1) / (t2 - t1);
    const lerpFactor = Math.max(0, Math.min(1, t));
    
    // 위치 보간
    const pos1 = buffer.positions[index1];
    const pos2 = buffer.positions[index2];
    const interpolatedPos = new THREE.Vector3().lerpVectors(pos1, pos2, lerpFactor);
    
    // 속도 기반 예측 (더 부드러운 움직임)
    if (buffer.positions.length >= 2) {
        const velocity = new THREE.Vector3()
            .subVectors(pos2, pos1)
            .multiplyScalar(1 / ((t2 - t1) / 1000));
        
        // 미래 위치 예측 (지연 보정)
        const predictionTime = PlayerInterpolation.interpolationDelay / 1000;
        interpolatedPos.add(velocity.multiplyScalar(predictionTime));
    }
    
    // 회전 보간
    const rot1 = buffer.rotations[index1];
    const rot2 = buffer.rotations[index2];
    const interpolatedRot = THREE.MathUtils.lerp(rot1, rot2, lerpFactor);
    
    // 적용
    player.mesh.position.lerp(interpolatedPos, 0.3);
    player.mesh.rotation.y = THREE.MathUtils.lerp(player.mesh.rotation.y, interpolatedRot, 0.3);
}

// ==================== 향상된 플레이어 업데이트 ====================
function updateOtherPlayersEnhanced(deltaTime) {
    Object.keys(players).forEach(playerId => {
        if (playerId === myPlayerId) return;
        
        const player = players[playerId];
        if (!player || !player.mesh) return;
        
        // 향상된 인터폴레이션 사용
        interpolatePlayer(playerId, deltaTime);
        
        // 애니메이션 업데이트 (속도 기반)
        if (player.lastPosition) {
            const velocity = player.mesh.position.distanceTo(player.lastPosition) / deltaTime;
            // 걷기/달리기 애니메이션 (간단한 예시)
            if (velocity > 0.1) {
                player.mesh.rotation.z = Math.sin(Date.now() * 0.01) * 0.1;
            } else {
                player.mesh.rotation.z = 0;
            }
        }
        player.lastPosition = player.mesh.position.clone();
    });
}

// ==================== 네트워크 상태 UI ====================
function createNetworkStatusUI() {
    const networkStatus = document.createElement('div');
    networkStatus.id = 'networkStatus';
    networkStatus.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        background: rgba(0, 0, 0, 0.7);
        color: #fff;
        padding: 10px;
        border-radius: 5px;
        font-family: monospace;
        font-size: 12px;
        z-index: 1000;
        display: none;
    `;
    
    document.body.appendChild(networkStatus);
    return networkStatus;
}

let networkStatusVisible = false;
function updateNetworkStatusUI() {
    let networkStatus = document.getElementById('networkStatus');
    if (!networkStatus) {
        networkStatus = createNetworkStatusUI();
    }
    
    if (!NetworkState.isConnected) {
        networkStatus.style.display = 'none';
        return;
    }
    
    // F3 키로 토글 (keys 객체가 있는 경우)
    if (typeof keys !== 'undefined' && keys['F3']) {
        networkStatusVisible = !networkStatusVisible;
    }
    
    networkStatus.style.display = networkStatusVisible ? 'block' : 'none';
    
    const pingColor = NetworkState.ping < 50 ? '#0f0' : 
                     NetworkState.ping < 100 ? '#ff0' : '#f00';
    
    networkStatus.innerHTML = `
        <div style="color: ${pingColor}">핑: ${Math.round(NetworkState.ping)}ms</div>
        <div>지연: ${Math.round(NetworkState.latency)}ms</div>
        <div>지터: ${Math.round(NetworkState.jitter)}ms</div>
        <div>패킷 손실: ${NetworkState.packetLoss.toFixed(1)}%</div>
        <div>연결 상태: ${NetworkState.isConnected ? '연결됨' : '연결 끊김'}</div>
    `;
}

// ==================== 재연결 시스템 ====================
function attemptReconnect() {
    if (NetworkState.reconnectAttempts >= NetworkState.maxReconnectAttempts) {
        console.error('최대 재연결 시도 횟수 초과');
        return;
    }
    
    NetworkState.reconnectAttempts++;
    console.log(`재연결 시도 ${NetworkState.reconnectAttempts}/${NetworkState.maxReconnectAttempts}...`);
    
    setTimeout(() => {
        if (socket && !socket.connected) {
            socket.connect();
        }
    }, 1000 * NetworkState.reconnectAttempts);
}

// ==================== 서버 시간 동기화 ====================
function getServerTime() {
    return Date.now() + NetworkState.serverTimeOffset;
}

// ==================== 초기화 ====================
function initEnhancedMultiplayer() {
    // 핑 측정 주기적으로 실행
    if (typeof socket !== 'undefined' && socket && socket.connected) {
        setInterval(measurePing, 1000);
    }
    
    // 네트워크 상태 UI 업데이트
    setInterval(updateNetworkStatusUI, 100);
    
    // F3 키 이벤트 리스너 추가
    if (typeof window !== 'undefined') {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'F3') {
                e.preventDefault();
                networkStatusVisible = !networkStatusVisible;
            }
        });
    }
}

// 전역으로 노출
if (typeof window !== 'undefined') {
    window.NetworkState = NetworkState;
    window.ClientPrediction = ClientPrediction;
    window.PlayerInterpolation = PlayerInterpolation;
    window.updateOtherPlayersEnhanced = updateOtherPlayersEnhanced;
    window.addPlayerUpdate = addPlayerUpdate;
    window.applyServerCorrection = applyServerCorrection;
    window.getServerTime = getServerTime;
    window.attemptReconnect = attemptReconnect;
    window.initEnhancedMultiplayer = initEnhancedMultiplayer;
}

