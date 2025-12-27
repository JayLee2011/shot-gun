// ==================== 프리미엄 오디오 시스템 (6배 고품질) ====================
// 3D 오디오, 리버브, 이퀄라이저, 다이나믹 레인지

class PremiumAudio {
    constructor() {
        this.context = null;
        this.masterGain = null;
        this.reverbConvolver = null;
        this.compressor = null;
        this.analyser = null;
        this.sounds = new Map();
        this.listener = null;
        
        this.init();
    }
    
    async init() {
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
            
            // 마스터 게인
            this.masterGain = this.context.createGain();
            this.masterGain.connect(this.context.destination);
            this.masterGain.gain.value = 0.7;
            
            // 컴프레서 (다이나믹 레인지 조절)
            this.compressor = this.context.createDynamicsCompressor();
            this.compressor.threshold.value = -24;
            this.compressor.knee.value = 30;
            this.compressor.ratio.value = 12;
            this.compressor.attack.value = 0.003;
            this.compressor.release.value = 0.25;
            this.compressor.connect(this.masterGain);
            
            // 리스너 (3D 오디오용)
            this.listener = this.context.listener;
            
            // 분석기 (시각화용)
            this.analyser = this.context.createAnalyser();
            this.analyser.fftSize = 2048;
            this.analyser.connect(this.compressor);
            
            console.log('프리미엄 오디오 시스템 초기화 완료');
        } catch (e) {
            console.error('오디오 초기화 실패:', e);
        }
    }
    
    // 3D 오디오 소스 생성
    create3DSound(buffer, position, options = {}) {
        const source = this.context.createBufferSource();
        const panner = this.context.createPanner();
        const gainNode = this.context.createGain();
        
        source.buffer = buffer;
        
        // 3D 포지셔닝
        panner.panningModel = 'HRTF'; // Head-Related Transfer Function
        panner.distanceModel = 'inverse';
        panner.refDistance = options.refDistance || 1;
        panner.maxDistance = options.maxDistance || 100;
        panner.rolloffFactor = options.rolloffFactor || 1;
        panner.coneInnerAngle = options.coneInnerAngle || 360;
        panner.coneOuterAngle = options.coneOuterAngle || 360;
        panner.coneOuterGain = options.coneOuterGain || 0;
        
        // 위치 설정
        if (panner.positionX) {
            panner.positionX.value = position.x;
            panner.positionY.value = position.y;
            panner.positionZ.value = position.z;
        } else {
            panner.setPosition(position.x, position.y, position.z);
        }
        
        // 볼륨
        gainNode.gain.value = options.volume || 1.0;
        
        // 연결
        source.connect(gainNode);
        gainNode.connect(panner);
        panner.connect(this.analyser);
        
        return { source, panner, gainNode };
    }
    
    // 고품질 사운드 생성 (프로그래밍 방식)
    createHighQualitySound(frequency, duration, type = 'sine', options = {}) {
        const sampleRate = this.context.sampleRate;
        const buffer = this.context.createBuffer(
            1,
            sampleRate * duration,
            sampleRate
        );
        
        const data = buffer.getChannelData(0);
        const envelope = this.createEnvelope(duration, sampleRate, options.envelope || 'adsr');
        
        for (let i = 0; i < data.length; i++) {
            const t = i / sampleRate;
            let value = 0;
            
            switch(type) {
                case 'sine':
                    value = Math.sin(2 * Math.PI * frequency * t);
                    break;
                case 'square':
                    value = Math.sign(Math.sin(2 * Math.PI * frequency * t));
                    break;
                case 'sawtooth':
                    value = 2 * (t * frequency - Math.floor(t * frequency + 0.5));
                    break;
                case 'triangle':
                    value = 2 * Math.abs(2 * (t * frequency - Math.floor(t * frequency + 0.5))) - 1;
                    break;
                case 'noise':
                    value = Math.random() * 2 - 1;
                    break;
            }
            
            // 엔벨로프 적용
            value *= envelope[Math.floor(i / sampleRate * envelope.length * duration)] || 0;
            
            // 왜곡 (선택적)
            if (options.distortion) {
                value = Math.tanh(value * options.distortion) / options.distortion;
            }
            
            // 필터 (선택적)
            if (options.filter) {
                // 간단한 저역 통과 필터
                value = this.applyLowPass(value, options.filter.cutoff || 1000, sampleRate);
            }
            
            data[i] = value * (options.volume || 1.0);
        }
        
        return buffer;
    }
    
    // 엔벨로프 생성
    createEnvelope(duration, sampleRate, type = 'adsr') {
        const length = Math.floor(duration * sampleRate);
        const envelope = new Float32Array(length);
        
        switch(type) {
            case 'adsr':
                const attackTime = 0.01; // 10ms
                const decayTime = 0.1; // 100ms
                const sustainLevel = 0.7;
                const releaseTime = 0.2; // 200ms
                
                const attackSamples = Math.floor(attackTime * sampleRate);
                const decaySamples = Math.floor(decayTime * sampleRate);
                const releaseSamples = Math.floor(releaseTime * sampleRate);
                const sustainSamples = length - attackSamples - decaySamples - releaseSamples;
                
                // Attack
                for (let i = 0; i < attackSamples; i++) {
                    envelope[i] = i / attackSamples;
                }
                
                // Decay
                for (let i = 0; i < decaySamples; i++) {
                    const t = i / decaySamples;
                    envelope[attackSamples + i] = 1 - (1 - sustainLevel) * t;
                }
                
                // Sustain
                for (let i = 0; i < sustainSamples; i++) {
                    envelope[attackSamples + decaySamples + i] = sustainLevel;
                }
                
                // Release
                for (let i = 0; i < releaseSamples; i++) {
                    const t = i / releaseSamples;
                    envelope[attackSamples + decaySamples + sustainSamples + i] = sustainLevel * (1 - t);
                }
                break;
                
            case 'exponential':
                for (let i = 0; i < length; i++) {
                    const t = i / length;
                    envelope[i] = Math.exp(-t * 5);
                }
                break;
                
            default:
                for (let i = 0; i < length; i++) {
                    envelope[i] = 1;
                }
        }
        
        return envelope;
    }
    
    // 저역 통과 필터
    applyLowPass(value, cutoff, sampleRate) {
        const rc = 1.0 / (cutoff * 2 * Math.PI);
        const dt = 1.0 / sampleRate;
        const alpha = dt / (rc + dt);
        
        if (!this.lowPassState) {
            this.lowPassState = 0;
        }
        
        this.lowPassState += alpha * (value - this.lowPassState);
        return this.lowPassState;
    }
    
    // 리버브 효과 추가
    addReverb(source, roomSize = 0.5, damping = 0.3) {
        const convolver = this.context.createConvolver();
        const impulse = this.createImpulseResponse(roomSize, damping);
        convolver.buffer = impulse;
        
        const reverbGain = this.context.createGain();
        reverbGain.gain.value = 0.3;
        
        source.connect(convolver);
        convolver.connect(reverbGain);
        reverbGain.connect(this.analyser);
        
        return { convolver, reverbGain };
    }
    
    // 임펄스 응답 생성 (리버브용)
    createImpulseResponse(duration, decay, reverse = false) {
        const sampleRate = this.context.sampleRate;
        const length = sampleRate * duration;
        const impulse = this.context.createBuffer(2, length, sampleRate);
        const leftChannel = impulse.getChannelData(0);
        const rightChannel = impulse.getChannelData(1);
        
        for (let i = 0; i < length; i++) {
            const n = reverse ? length - i : i;
            leftChannel[i] = (Math.random() * 2 - 1) * Math.pow(n / length, decay);
            rightChannel[i] = (Math.random() * 2 - 1) * Math.pow(n / length, decay);
        }
        
        return impulse;
    }
    
    // 이퀄라이저 설정
    createEqualizer(source) {
        const bands = [
            { frequency: 60, type: 'lowshelf', gain: 0 },
            { frequency: 170, type: 'peaking', gain: 0 },
            { frequency: 310, type: 'peaking', gain: 0 },
            { frequency: 600, type: 'peaking', gain: 0 },
            { frequency: 1000, type: 'peaking', gain: 0 },
            { frequency: 3000, type: 'peaking', gain: 0 },
            { frequency: 6000, type: 'peaking', gain: 0 },
            { frequency: 12000, type: 'peaking', gain: 0 },
            { frequency: 14000, type: 'highshelf', gain: 0 }
        ];
        
        const filters = [];
        let currentNode = source;
        
        bands.forEach(band => {
            const filter = this.context.createBiquadFilter();
            filter.type = band.type;
            filter.frequency.value = band.frequency;
            filter.Q.value = 1;
            filter.gain.value = band.gain;
            
            currentNode.connect(filter);
            currentNode = filter;
            filters.push(filter);
        });
        
        currentNode.connect(this.analyser);
        
        return { filters, setBandGain: (index, gain) => {
            if (filters[index]) {
                filters[index].gain.value = gain;
            }
        }};
    }
    
    // 오디오 시각화 데이터 가져오기
    getVisualizationData() {
        if (!this.analyser) return null;
        
        const bufferLength = this.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        this.analyser.getByteFrequencyData(dataArray);
        
        return dataArray;
    }
    
    // 리스너 위치 업데이트 (3D 오디오용)
    updateListenerPosition(position, forward, up) {
        if (!this.listener) return;
        
        if (this.listener.positionX) {
            this.listener.positionX.value = position.x;
            this.listener.positionY.value = position.y;
            this.listener.positionZ.value = position.z;
        } else {
            this.listener.setPosition(position.x, position.y, position.z);
        }
        
        if (this.listener.forwardX) {
            this.listener.forwardX.value = forward.x;
            this.listener.forwardY.value = forward.y;
            this.listener.forwardZ.value = forward.z;
            
            this.listener.upX.value = up.x;
            this.listener.upY.value = up.y;
            this.listener.upZ.value = up.z;
        } else {
            this.listener.setOrientation(forward.x, forward.y, forward.z, up.x, up.y, up.z);
        }
    }
}

window.PremiumAudio = PremiumAudio;


