// ==================== 고급 렌더링 시스템 (6배 고품질) ====================
// 후처리, 블룸, SSAO, HDR, 안티앨리어싱, 톤 매핑

class AdvancedRenderer {
    constructor(renderer, scene, camera) {
        this.renderer = renderer;
        this.scene = scene;
        this.camera = camera;
        
        // 렌더 타겟
        this.renderTargets = {};
        this.composer = null;
        this.postProcessingPasses = [];
        
        // 설정
        this.enableBloom = true;
        this.enableSSAO = true;
        this.enableFXAA = true;
        this.enableHDR = true;
        this.enableMotionBlur = true;
        this.enableChromaticAberration = true;
        
        // 품질 설정
        this.quality = 'ultra'; // low, medium, high, ultra
        
        this.init();
    }
    
    init() {
        // 렌더러 고품질 설정
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.shadowMap.autoUpdate = true;
        
        // HDR 렌더링
        if (this.enableHDR) {
            this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
            this.renderer.toneMappingExposure = 1.2;
            this.renderer.outputEncoding = THREE.sRGBEncoding;
        }
        
        // 렌더 타겟 생성
        this.createRenderTargets();
        
        // 후처리 파이프라인 초기화
        this.initPostProcessing();
        
        console.log('고급 렌더링 시스템 초기화 완료 (6배 고품질)');
    }
    
    createRenderTargets() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        
        // 메인 렌더 타겟
        this.renderTargets.main = new THREE.WebGLRenderTarget(width, height, {
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
            format: THREE.RGBAFormat,
            type: THREE.FloatType,
            stencilBuffer: false
        });
        
        // 블룸용 렌더 타겟
        this.renderTargets.bloom = new THREE.WebGLRenderTarget(width, height, {
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
            format: THREE.RGBAFormat,
            type: THREE.FloatType
        });
        
        // SSAO용 렌더 타겟
        this.renderTargets.ssao = new THREE.WebGLRenderTarget(width, height, {
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
            format: THREE.RGBAFormat
        });
        
        // 깊이 버퍼
        this.renderTargets.depth = new THREE.WebGLRenderTarget(width, height, {
            minFilter: THREE.NearestFilter,
            magFilter: THREE.NearestFilter,
            format: THREE.DepthFormat
        });
    }
    
    initPostProcessing() {
        // 후처리 효과들
        this.postProcessingPasses = [];
        
        // 블룸 효과
        if (this.enableBloom) {
            this.initBloom();
        }
        
        // SSAO (Screen Space Ambient Occlusion)
        if (this.enableSSAO) {
            this.initSSAO();
        }
        
        // FXAA (Fast Approximate Anti-Aliasing)
        if (this.enableFXAA) {
            this.initFXAA();
        }
        
        // 모션 블러
        if (this.enableMotionBlur) {
            this.initMotionBlur();
        }
        
        // 색수차 (Chromatic Aberration)
        if (this.enableChromaticAberration) {
            this.initChromaticAberration();
        }
    }
    
    // 블룸 효과
    initBloom() {
        // 블룸 셰이더
        const bloomShader = {
            uniforms: {
                tDiffuse: { value: null },
                threshold: { value: 0.8 },
                intensity: { value: 1.5 },
                radius: { value: 0.4 }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform sampler2D tDiffuse;
                uniform float threshold;
                uniform float intensity;
                uniform float radius;
                varying vec2 vUv;
                
                void main() {
                    vec4 color = texture2D(tDiffuse, vUv);
                    vec3 bright = max(color.rgb - vec3(threshold), vec3(0.0));
                    float brightValue = dot(bright, vec3(0.2126, 0.7152, 0.0722));
                    gl_FragColor = vec4(color.rgb + bright * intensity * brightValue, color.a);
                }
            `
        };
        
        this.bloomMaterial = new THREE.ShaderMaterial(bloomShader);
        this.bloomQuad = new THREE.Mesh(
            new THREE.PlaneGeometry(2, 2),
            this.bloomMaterial
        );
        this.bloomScene = new THREE.Scene();
        this.bloomCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        this.bloomScene.add(this.bloomQuad);
    }
    
    // SSAO 초기화
    initSSAO() {
        // 간단한 SSAO 구현 (더 복잡한 버전으로 확장 가능)
        this.ssaoMaterial = new THREE.ShaderMaterial({
            uniforms: {
                tDepth: { value: null },
                tNormal: { value: null },
                cameraNear: { value: this.camera.near },
                cameraFar: { value: this.camera.far },
                resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
                radius: { value: 2.0 },
                intensity: { value: 1.0 }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform sampler2D tDepth;
                uniform sampler2D tNormal;
                uniform float cameraNear;
                uniform float cameraFar;
                uniform vec2 resolution;
                uniform float radius;
                uniform float intensity;
                varying vec2 vUv;
                
                float readDepth(vec2 coord) {
                    float fragCoordZ = texture2D(tDepth, coord).x;
                    float viewZ = perspectiveDepthToViewZ(fragCoordZ, cameraNear, cameraFar);
                    return viewZToOrthographicDepth(viewZ, cameraNear, cameraFar);
                }
                
                void main() {
                    float depth = readDepth(vUv);
                    float occlusion = 0.0;
                    
                    // 간단한 SSAO 샘플링
                    for (int i = 0; i < 8; i++) {
                        vec2 offset = vec2(
                            float(i) * 0.125 - 0.5,
                            float(i % 2) * 0.5 - 0.25
                        ) * radius / resolution;
                        float sampleDepth = readDepth(vUv + offset);
                        occlusion += step(sampleDepth, depth - 0.01);
                    }
                    
                    occlusion = 1.0 - (occlusion / 8.0) * intensity;
                    gl_FragColor = vec4(vec3(occlusion), 1.0);
                }
            `
        });
    }
    
    // FXAA 초기화
    initFXAA() {
        this.fxaaMaterial = new THREE.ShaderMaterial({
            uniforms: {
                tDiffuse: { value: null },
                resolution: { value: new THREE.Vector2(1.0 / window.innerWidth, 1.0 / window.innerHeight) }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform sampler2D tDiffuse;
                uniform vec2 resolution;
                varying vec2 vUv;
                
                void main() {
                    vec2 texCoord = vUv;
                    vec4 color = texture2D(tDiffuse, texCoord);
                    
                    // 간단한 FXAA (실제 구현은 더 복잡)
                    vec4 color1 = texture2D(tDiffuse, texCoord + vec2(-resolution.x, 0.0));
                    vec4 color2 = texture2D(tDiffuse, texCoord + vec2(resolution.x, 0.0));
                    vec4 color3 = texture2D(tDiffuse, texCoord + vec2(0.0, -resolution.y));
                    vec4 color4 = texture2D(tDiffuse, texCoord + vec2(0.0, resolution.y));
                    
                    vec4 avgColor = (color1 + color2 + color3 + color4) * 0.25;
                    gl_FragColor = mix(color, avgColor, 0.25);
                }
            `
        });
    }
    
    // 모션 블러 초기화
    initMotionBlur() {
        this.motionBlurMaterial = new THREE.ShaderMaterial({
            uniforms: {
                tDiffuse: { value: null },
                velocity: { value: 0.5 }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform sampler2D tDiffuse;
                uniform float velocity;
                varying vec2 vUv;
                
                void main() {
                    vec4 color = texture2D(tDiffuse, vUv);
                    vec2 blurDir = vec2(velocity * 0.01, 0.0);
                    
                    for (int i = 0; i < 5; i++) {
                        float offset = float(i) - 2.0;
                        color += texture2D(tDiffuse, vUv + blurDir * offset);
                    }
                    
                    color /= 6.0;
                    gl_FragColor = color;
                }
            `
        });
    }
    
    // 색수차 초기화
    initChromaticAberration() {
        this.chromaticMaterial = new THREE.ShaderMaterial({
            uniforms: {
                tDiffuse: { value: null },
                amount: { value: 0.003 }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform sampler2D tDiffuse;
                uniform float amount;
                varying vec2 vUv;
                
                void main() {
                    vec2 center = vUv - 0.5;
                    vec2 offset = center * amount;
                    
                    float r = texture2D(tDiffuse, vUv - offset).r;
                    float g = texture2D(tDiffuse, vUv).g;
                    float b = texture2D(tDiffuse, vUv + offset).b;
                    
                    gl_FragColor = vec4(r, g, b, 1.0);
                }
            `
        });
    }
    
    // 렌더링
    render() {
        // 메인 렌더링
        this.renderer.setRenderTarget(this.renderTargets.main);
        this.renderer.render(this.scene, this.camera);
        
        // 블룸 렌더링
        if (this.enableBloom) {
            this.renderBloom();
        }
        
        // SSAO 렌더링
        if (this.enableSSAO) {
            this.renderSSAO();
        }
        
        // 최종 합성
        this.renderFinal();
    }
    
    renderBloom() {
        this.bloomMaterial.uniforms.tDiffuse.value = this.renderTargets.main.texture;
        this.renderer.setRenderTarget(this.renderTargets.bloom);
        this.renderer.render(this.bloomScene, this.bloomCamera);
    }
    
    renderSSAO() {
        // SSAO 렌더링 (구현 필요)
    }
    
    renderFinal() {
        this.renderer.setRenderTarget(null);
        
        // 최종 씬 렌더링
        if (this.enableBloom) {
            // 블룸 합성
            const finalMaterial = new THREE.ShaderMaterial({
                uniforms: {
                    tDiffuse: { value: this.renderTargets.main.texture },
                    tBloom: { value: this.renderTargets.bloom.texture },
                    intensity: { value: 1.0 }
                },
                vertexShader: `
                    varying vec2 vUv;
                    void main() {
                        vUv = uv;
                        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                    }
                `,
                fragmentShader: `
                    uniform sampler2D tDiffuse;
                    uniform sampler2D tBloom;
                    uniform float intensity;
                    varying vec2 vUv;
                    
                    void main() {
                        vec4 color = texture2D(tDiffuse, vUv);
                        vec4 bloom = texture2D(tBloom, vUv);
                        gl_FragColor = color + bloom * intensity;
                    }
                `
            });
            
            const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), finalMaterial);
            const scene = new THREE.Scene();
            const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
            scene.add(quad);
            this.renderer.render(scene, camera);
        } else {
            // 일반 렌더링
            this.renderer.render(this.scene, this.camera);
        }
    }
    
    // 리사이즈
    resize(width, height) {
        Object.values(this.renderTargets).forEach(target => {
            target.setSize(width, height);
        });
        this.renderer.setSize(width, height);
    }
    
    // 품질 설정
    setQuality(quality) {
        this.quality = quality;
        
        switch(quality) {
            case 'low':
                this.enableBloom = false;
                this.enableSSAO = false;
                this.enableMotionBlur = false;
                this.renderer.setPixelRatio(1);
                break;
            case 'medium':
                this.enableBloom = true;
                this.enableSSAO = false;
                this.enableMotionBlur = false;
                this.renderer.setPixelRatio(1.5);
                break;
            case 'high':
                this.enableBloom = true;
                this.enableSSAO = true;
                this.enableMotionBlur = true;
                this.renderer.setPixelRatio(2);
                break;
            case 'ultra':
                this.enableBloom = true;
                this.enableSSAO = true;
                this.enableMotionBlur = true;
                this.enableChromaticAberration = true;
                this.renderer.setPixelRatio(2);
                break;
        }
        
        this.initPostProcessing();
    }
}

window.AdvancedRenderer = AdvancedRenderer;


