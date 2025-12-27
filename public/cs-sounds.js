// ==================== CS 스타일 고품질 사운드 시스템 ====================

let csSoundContext = null;
let csSounds = {};

// CS 사운드 초기화
function initCSSounds() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    csSoundContext = audioContext;
    
    // 무기별 사운드 생성
    createWeaponSounds();
    createActionSounds();
    createUISounds();
}

// 무기 발사음 생성 (CS 스타일)
function createWeaponSounds() {
    // AK-47
    csSounds.ak47_shoot = createCSGunSound(800, 0.12, 'sawtooth', 0.8);
    csSounds.ak47_reload = createCSReloadSound([400, 450, 500, 480], 0.6);
    
    // M4A1
    csSounds.m4a1_shoot = createCSGunSound(750, 0.10, 'sawtooth', 0.75);
    csSounds.m4a1_silenced = createCSGunSound(600, 0.08, 'sine', 0.5);
    csSounds.m4a1_reload = createCSReloadSound([420, 470, 520, 500], 0.65);
    
    // AWP
    csSounds.awp_shoot = createCSSniperSound(500, 0.15, 0.95);
    csSounds.awp_reload = createCSBoltActionSound();
    
    // Desert Eagle
    csSounds.deagle_shoot = createCSPistolSound(600, 0.18, 0.9);
    csSounds.deagle_reload = createCSMagazineReloadSound([450, 500, 480], 0.5);
    
    // Glock
    csSounds.glock_shoot = createCSPistolSound(500, 0.10, 0.7);
    csSounds.glock_reload = createCSMagazineReloadSound([380, 420, 400], 0.4);
    
    // USP
    csSounds.usp_shoot = createCSPistolSound(550, 0.12, 0.75);
    csSounds.usp_silenced = createCSPistolSound(400, 0.08, 0.5);
    csSounds.usp_reload = createCSMagazineReloadSound([400, 450, 430], 0.45);
    
    // P90
    csSounds.p90_shoot = createCSGunSound(900, 0.08, 'square', 0.7);
    csSounds.p90_reload = createCSReloadSound([500, 550, 520], 0.6);
    
    // MP5
    csSounds.mp5_shoot = createCSGunSound(850, 0.09, 'square', 0.72);
    csSounds.mp5_reload = createCSReloadSound([480, 530, 510], 0.58);
    
    // Shotgun
    csSounds.shotgun_shoot = createCSShotgunSound(12);
    csSounds.shotgun_reload = createCSPumpActionSound();
}

// CS 스타일 총소리 생성
function createCSGunSound(frequency, duration, waveType, volume) {
    return function() {
        if (!csSoundContext || csSoundContext.state !== 'running') return;
        
        const oscillator = csSoundContext.createOscillator();
        const gainNode = csSoundContext.createGain();
        const compressor = csSoundContext.createDynamicsCompressor();
        
        oscillator.type = waveType || 'sawtooth';
        oscillator.frequency.setValueAtTime(frequency, csSoundContext.currentTime);
        
        // ADSR 엔벨로프
        const attack = 0.001;
        const decay = 0.05;
        const sustain = 0.3;
        const release = duration - attack - decay;
        
        gainNode.gain.setValueAtTime(0, csSoundContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(volume, csSoundContext.currentTime + attack);
        gainNode.gain.linearRampToValueAtTime(sustain * volume, csSoundContext.currentTime + attack + decay);
        gainNode.gain.setValueAtTime(sustain * volume, csSoundContext.currentTime + attack + decay);
        gainNode.gain.linearRampToValueAtTime(0, csSoundContext.currentTime + duration);
        
        // 컴프레서로 더 현실적인 소리
        compressor.threshold.value = -24;
        compressor.knee.value = 30;
        compressor.ratio.value = 12;
        compressor.attack.value = 0.003;
        compressor.release.value = 0.25;
        
        oscillator.connect(gainNode);
        gainNode.connect(compressor);
        compressor.connect(csSoundContext.destination);
        
        oscillator.start(csSoundContext.currentTime);
        oscillator.stop(csSoundContext.currentTime + duration);
    };
}

// 저격총 소리
function createCSSniperSound(frequency, duration, volume) {
    return function() {
        if (!csSoundContext || csSoundContext.state !== 'running') return;
        
        const oscillator = csSoundContext.createOscillator();
        const gainNode = csSoundContext.createGain();
        
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(frequency, csSoundContext.currentTime);
        
        gainNode.gain.setValueAtTime(0, csSoundContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(volume, csSoundContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, csSoundContext.currentTime + duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(csSoundContext.destination);
        
        oscillator.start(csSoundContext.currentTime);
        oscillator.stop(csSoundContext.currentTime + duration);
    };
}

// 권총 소리
function createCSPistolSound(frequency, duration, volume) {
    return function() {
        if (!csSoundContext || csSoundContext.state !== 'running') return;
        
        const oscillator = csSoundContext.createOscillator();
        const gainNode = csSoundContext.createGain();
        
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(frequency, csSoundContext.currentTime);
        
        gainNode.gain.setValueAtTime(0, csSoundContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(volume, csSoundContext.currentTime + 0.002);
        gainNode.gain.exponentialRampToValueAtTime(0.01, csSoundContext.currentTime + duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(csSoundContext.destination);
        
        oscillator.start(csSoundContext.currentTime);
        oscillator.stop(csSoundContext.currentTime + duration);
    };
}

// 샷건 소리
function createCSShotgunSound(pellets) {
    return function() {
        if (!csSoundContext || csSoundContext.state !== 'running') return;
        
        for (let i = 0; i < pellets; i++) {
            setTimeout(() => {
                const oscillator = csSoundContext.createOscillator();
                const gainNode = csSoundContext.createGain();
                
                const freq = 600 + Math.random() * 200;
                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(freq, csSoundContext.currentTime);
                
                gainNode.gain.setValueAtTime(0, csSoundContext.currentTime);
                gainNode.gain.linearRampToValueAtTime(0.3, csSoundContext.currentTime + 0.001);
                gainNode.gain.exponentialRampToValueAtTime(0.01, csSoundContext.currentTime + 0.1);
                
                oscillator.connect(gainNode);
                gainNode.connect(csSoundContext.destination);
                
                oscillator.start(csSoundContext.currentTime);
                oscillator.stop(csSoundContext.currentTime + 0.1);
            }, i * 5);
        }
    };
}

// 재장전 소리
function createCSReloadSound(frequencies, volume) {
    return function() {
        if (!csSoundContext || csSoundContext.state !== 'running') return;
        
        frequencies.forEach((freq, index) => {
            setTimeout(() => {
                const oscillator = csSoundContext.createOscillator();
                const gainNode = csSoundContext.createGain();
                
                oscillator.type = 'square';
                oscillator.frequency.setValueAtTime(freq, csSoundContext.currentTime);
                
                gainNode.gain.setValueAtTime(0, csSoundContext.currentTime);
                gainNode.gain.linearRampToValueAtTime(volume, csSoundContext.currentTime + 0.01);
                gainNode.gain.linearRampToValueAtTime(0, csSoundContext.currentTime + 0.1);
                
                oscillator.connect(gainNode);
                gainNode.connect(csSoundContext.destination);
                
                oscillator.start(csSoundContext.currentTime);
                oscillator.stop(csSoundContext.currentTime + 0.1);
            }, index * 200);
        });
    };
}

// 볼트 액션 소리
function createCSBoltActionSound() {
    return function() {
        if (!csSoundContext || csSoundContext.state !== 'running') return;
        
        // 볼트 당기기
        setTimeout(() => {
            const osc1 = csSoundContext.createOscillator();
            const gain1 = csSoundContext.createGain();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(300, csSoundContext.currentTime);
            gain1.gain.setValueAtTime(0.3, csSoundContext.currentTime);
            gain1.gain.linearRampToValueAtTime(0, csSoundContext.currentTime + 0.2);
            osc1.connect(gain1);
            gain1.connect(csSoundContext.destination);
            osc1.start();
            osc1.stop(csSoundContext.currentTime + 0.2);
        }, 0);
        
        // 볼트 밀기
        setTimeout(() => {
            const osc2 = csSoundContext.createOscillator();
            const gain2 = csSoundContext.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(350, csSoundContext.currentTime);
            gain2.gain.setValueAtTime(0.3, csSoundContext.currentTime);
            gain2.gain.linearRampToValueAtTime(0, csSoundContext.currentTime + 0.2);
            osc2.connect(gain2);
            gain2.connect(csSoundContext.destination);
            osc2.start();
            osc2.stop(csSoundContext.currentTime + 0.2);
        }, 500);
    };
}

// 탄창 재장전 소리
function createCSMagazineReloadSound(frequencies, volume) {
    return createCSReloadSound(frequencies, volume);
}

// 펌프 액션 소리
function createCSPumpActionSound() {
    return function() {
        if (!csSoundContext || csSoundContext.state !== 'running') return;
        
        const oscillator = csSoundContext.createOscillator();
        const gainNode = csSoundContext.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(250, csSoundContext.currentTime);
        
        gainNode.gain.setValueAtTime(0, csSoundContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.4, csSoundContext.currentTime + 0.05);
        gainNode.gain.linearRampToValueAtTime(0, csSoundContext.currentTime + 0.3);
        
        oscillator.connect(gainNode);
        gainNode.connect(csSoundContext.destination);
        
        oscillator.start(csSoundContext.currentTime);
        oscillator.stop(csSoundContext.currentTime + 0.3);
    };
}

// 액션 사운드
function createActionSounds() {
    // 폭탄 설치
    csSounds.bomb_plant = function() {
        if (!csSoundContext || csSoundContext.state !== 'running') return;
        const osc = csSoundContext.createOscillator();
        const gain = csSoundContext.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, csSoundContext.currentTime);
        gain.gain.setValueAtTime(0.2, csSoundContext.currentTime);
        gain.gain.linearRampToValueAtTime(0, csSoundContext.currentTime + 0.5);
        osc.connect(gain);
        gain.connect(csSoundContext.destination);
        osc.start();
        osc.stop(csSoundContext.currentTime + 0.5);
    };
    
    // 폭탄 해체
    csSounds.bomb_defuse = function() {
        if (!csSoundContext || csSoundContext.state !== 'running') return;
        const osc = csSoundContext.createOscillator();
        const gain = csSoundContext.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, csSoundContext.currentTime);
        gain.gain.setValueAtTime(0.15, csSoundContext.currentTime);
        gain.gain.linearRampToValueAtTime(0, csSoundContext.currentTime + 0.3);
        osc.connect(gain);
        gain.connect(csSoundContext.destination);
        osc.start();
        osc.stop(csSoundContext.currentTime + 0.3);
    };
    
    // 폭탄 경고음
    csSounds.bomb_beep = function() {
        if (!csSoundContext || csSoundContext.state !== 'running') return;
        const osc = csSoundContext.createOscillator();
        const gain = csSoundContext.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, csSoundContext.currentTime);
        gain.gain.setValueAtTime(0.1, csSoundContext.currentTime);
        gain.gain.linearRampToValueAtTime(0, csSoundContext.currentTime + 0.1);
        osc.connect(gain);
        gain.connect(csSoundContext.destination);
        osc.start();
        osc.stop(csSoundContext.currentTime + 0.1);
    };
}

// UI 사운드
function createUISounds() {
    // 구매 성공
    csSounds.buy_success = function() {
        if (!csSoundContext || csSoundContext.state !== 'running') return;
        const osc = csSoundContext.createOscillator();
        const gain = csSoundContext.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, csSoundContext.currentTime);
        gain.gain.setValueAtTime(0.2, csSoundContext.currentTime);
        gain.gain.linearRampToValueAtTime(0, csSoundContext.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(csSoundContext.destination);
        osc.start();
        osc.stop(csSoundContext.currentTime + 0.2);
    };
    
    // 구매 실패
    csSounds.buy_fail = function() {
        if (!csSoundContext || csSoundContext.state !== 'running') return;
        const osc = csSoundContext.createOscillator();
        const gain = csSoundContext.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, csSoundContext.currentTime);
        gain.gain.setValueAtTime(0.2, csSoundContext.currentTime);
        gain.gain.linearRampToValueAtTime(0, csSoundContext.currentTime + 0.3);
        osc.connect(gain);
        gain.connect(csSoundContext.destination);
        osc.start();
        osc.stop(csSoundContext.currentTime + 0.3);
    };
}

// 사운드 재생
function playCSSound(soundName) {
    if (csSounds[soundName] && typeof csSounds[soundName] === 'function') {
        csSounds[soundName]();
    }
}

// 전역으로 내보내기
window.initCSSounds = initCSSounds;
window.playCSSound = playCSSound;
window.csSounds = csSounds;


