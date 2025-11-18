# Dispatch01 - Browser Optimization Project

브라우저별 최적화가 적용된 웹 애플리케이션 프로젝트입니다.

## 주요 기능

### 1. 브라우저 감지 및 기능 체크
- 자동 브라우저 감지 (Chrome, Firefox, Safari, Edge, Opera)
- 브라우저 버전 확인
- 모바일/데스크톱 감지
- 최신 웹 API 지원 여부 확인

### 2. 크로스 브라우저 호환성
- **Babel**: ES6+ 코드를 구형 브라우저에서도 실행 가능하도록 변환
- **Browserslist**: 지원할 브라우저 범위 설정
- **Polyfills**: 부족한 기능을 자동으로 보완
- **Autoprefixer**: CSS 벤더 프리픽스 자동 추가

### 3. 성능 최적화
- **Lazy Loading**: 이미지 지연 로딩으로 초기 로딩 속도 개선
- **Code Splitting**: 코드를 청크로 분할하여 필요한 것만 로드
- **Caching**: localStorage 기반 캐싱 시스템
- **Minification**: JavaScript와 CSS 압축
- **Tree Shaking**: 사용하지 않는 코드 제거

### 4. 브라우저별 CSS 최적화
- CSS Grid와 Flexbox 지원
- CSS Variables 활용
- 다크 모드 지원
- 반응형 디자인
- 접근성 고려 (prefers-reduced-motion)

## 프로젝트 구조

```
Dispatch01/
├── src/
│   ├── js/
│   │   ├── index.js          # 메인 애플리케이션
│   │   └── polyfills.js      # 폴리필 모음
│   ├── css/
│   │   └── base.css          # 기본 스타일 및 최적화
│   └── utils/
│       ├── browserDetect.js  # 브라우저 감지 유틸리티
│       └── performance.js    # 성능 최적화 유틸리티
├── public/
│   └── index.html            # HTML 템플릿
├── dist/                     # 빌드 결과물 (자동 생성)
├── .browserslistrc          # 지원 브라우저 설정
├── babel.config.js          # Babel 설정
├── postcss.config.js        # PostCSS 설정
├── webpack.config.js        # Webpack 설정
└── package.json             # 프로젝트 의존성

## 시작하기

### 설치

```bash
npm install
```

### 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000` 을 열어 확인할 수 있습니다.

### 프로덕션 빌드

```bash
npm run build
```

빌드된 파일은 `dist/` 폴더에 생성됩니다.

### 빌드 결과 미리보기

```bash
npm start
```

## 지원 브라우저

현재 설정으로 다음 브라우저를 지원합니다:

- Chrome (최신 2개 버전)
- Firefox (최신 2개 버전 + ESR)
- Safari (최신 2개 버전)
- Edge (최신 2개 버전)
- Opera (최신 2개 버전)
- 시장 점유율 0.5% 이상의 브라우저

**제외**: IE 11, Opera Mini

## 주요 최적화 기법

### JavaScript 최적화
- Babel을 통한 ES6+ 트랜스파일링
- Core-js를 통한 폴리필 자동 주입
- Terser를 통한 코드 압축 및 최적화
- 코드 스플리팅 및 동적 임포트

### CSS 최적화
- PostCSS Autoprefixer로 벤더 프리픽스 자동 추가
- CSS 압축 및 최적화
- 크리티컬 CSS 인라인 처리

### 로딩 최적화
- Intersection Observer를 활용한 이미지 지연 로딩
- 리소스 프리페치 및 프리로드
- requestIdleCallback을 활용한 저우선순위 작업 처리

### 성능 모니터링
- Performance API를 활용한 메트릭 수집
- Navigation Timing API
- Paint Timing API
- 커스텀 성능 마크 및 측정

## 기술 스택

- **빌드 도구**: Webpack 5
- **트랜스파일러**: Babel 7
- **CSS 처리**: PostCSS, Autoprefixer
- **폴리필**: Core-js 3, Regenerator Runtime
- **최적화**: Terser, CSS Minimizer

## 라이선스

MIT