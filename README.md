# 3D 총게임 멀티플레이어 (Counter-Strike 스타일)

고품질 3D 멀티플레이어 FPS 게임입니다. Counter-Strike 스타일의 게임플레이를 웹 브라우저에서 즐길 수 있습니다.

## 주요 기능

- 🎮 **Counter-Strike 스타일 게임플레이**
  - 라운드 기반 게임 모드
  - 폭탄 설치/해체 메커니즘
  - 팀 전투 (Terrorists vs Counter-Terrorists)
  - 구매 시스템 (무기, 장비)

- 🔫 **다양한 무기 시스템**
  - 50+ 종류의 무기
  - 각 무기별 고유한 3D 모델
  - 무기별 맞춤 애니메이션 (재장전, 발사, 드로우)
  - 실제 총알 궤적과 탄피 배출

- 🎨 **고품질 그래픽**
  - Three.js 기반 3D 렌더링
  - PBR 머티리얼
  - 동적 조명 및 그림자
  - 후처리 효과 (Bloom, SSAO, Motion Blur 등)
  - HDR 렌더링

- 🎯 **CS2 스타일 UI**
  - 전술적 UI 디자인
  - 거친 금속 질감
  - 강조된 테두리
  - 실시간 스코어보드 및 킬 피드

- 🔊 **고급 오디오 시스템**
  - 3D 공간 오디오 (HRTF)
  - 거리 기반 감쇠
  - 무기별 맞춤 사운드 효과
  - 리버브 및 압축 효과

- ⚙️ **고급 물리 엔진**
  - Rigid Body Physics
  - 충돌 감지 (AABB, Sphere, Capsule)
  - 레이캐스팅
  - 공간 분할 최적화

## 실행 방법

### 필수 요구사항
- Node.js (v14 이상)
- npm 또는 yarn

### 설치 및 실행

1. 저장소 클론
```bash
git clone https://github.com/JayLee2011/shot-gun.git
cd shot-gun
```

2. 패키지 설치
```bash
npm install
```

3. 서버 실행
```bash
npm start
```

4. 브라우저에서 접속
```
http://localhost:3000
```

## 게임 조작법

- **WASD**: 이동
- **마우스**: 시점 조작
- **마우스 왼쪽 클릭**: 발사
- **R**: 재장전
- **Space**: 점프
- **Shift**: 달리기
- **B**: 구매 메뉴 (프리즈 타임 중)
- **E**: 폭탄 설치/해체
- **Tab**: 스코어보드

## 기술 스택

- **Backend**: Node.js, Express, Socket.io
- **Frontend**: Three.js, Web Audio API
- **Game Engine**: 자체 개발 물리 엔진
- **Rendering**: WebGL (Three.js)

## 라이선스

MIT License

## 기여

이슈 및 풀 리퀘스트를 환영합니다!
