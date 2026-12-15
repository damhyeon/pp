// 포트폴리오 PDF(2312_포트폴리오.pdf)의 내용을 그대로 옮긴 데이터
window.PORTFOLIO = {
  profile: {
    name: '이담현',
    nameEn: 'LEE DAMHYEON',
    school: '미림마이스터고등학교 SW과',
    email: 's2526@e-mirim.hs.kr',
    github: 'github.com/damhyeon',
  },

  skills: [
    { group: 'Language', items: ['JavaScript', 'TypeScript', 'Python'] },
    { group: 'Frontend', items: ['HTML', 'CSS', 'React', 'Vite', 'Tailwind CSS'] },
    { group: 'Backend · DB', items: ['Node.js', 'Express', 'MySQL'] },
    { group: 'Deploy · Tools', items: ['Vercel', 'Cloudflare', 'Render', 'Docker', 'GitHub Actions', 'Git', 'GitHub', 'Claude'] },
  ],

  projects: [
    {
      no: '01', title: '우천 취소 지킴이', en: 'Rain Cancel Guard', img: 'assets/w01-baseball.jpg',
      stack: 'JavaScript · 날씨 API', lang: 'HTML · CSS · JavaScript (OpenWeather API)',
      people: '2명', period: '2026.09 – 2026.11', team: true,
      purpose: 'KBO 8개 구장의 날씨 예보를 가져와, 경기가 우천 취소될 확률을 계산해 보여주는 서비스',
      core: ['외부 날씨 API 연동', '취소 확률 계산 로직', '서버 없는 정적 웹', 'Git 협업'],
      role: '서버 → 정적 사이트 전환 · 폴더 구조 정리 · 환불 버튼',
      links: [
        { label: 'GitHub', text: 'github.com/damhyeon/baseball', href: 'https://github.com/damhyeon/baseball' },
        { label: '배포', text: 'baseball-damhyeon.vercel.app', href: 'https://baseball-damhyeon.vercel.app' },
      ],
      deploy: {
        title: 'Node 프록시 서버 → 정적 웹사이트 전환',
        flows: [
          { label: 'BEFORE', nodes: [['브라우저', ''], ['Node 서버', 'server.js · /api/weather 프록시·캐시'], ['OpenWeather', '']] },
          { label: 'AFTER', nodes: [['브라우저', '캐시 5분(sessionStorage) · 중복 요청 합치기'], ['OpenWeather API', '브라우저가 직접 호출']] },
        ],
        note: 'HTML·CSS·JS 파일은 Cloudflare Pages가 빌드 없이 그대로 배포 — Node 런타임 · npm 의존성 0개',
        steps: [
          'js/server.js와 package.json 삭제 — 실행할 서버가 없어짐',
          'loadForecast()가 /api/weather 대신 api.openweathermap.org를 위도·경도로 직접 호출',
          '서버가 하던 캐시와 중복 요청 합치기를 브라우저 코드로 이동',
          'HTML·CSS 참조 경로를 실제 폴더 구조에 맞춤 — 정적 호스팅은 파일 위치가 곧 URL이라 server.js의 경로 변환이 없으면 전부 404',
        ],
        commits: '20b8f2d · 4e88028',
        settings: [['Framework preset', 'None'], ['Build command', '(비워 둠)'], ['Output directory', '/']],
        tradeoff: '정적 사이트는 API 키를 숨길 곳이 없어 config.js의 키가 공개됨 → OpenWeather에서 키에 호출 한도를 걸고 전용 키를 사용',
      },
      trouble: [
        { t: '서버가 통째로 꺼지는 문제', p: '목록에 등록된 파일이 디스크에 없으면 Node 서버 프로세스가 종료됨', c: 'createReadStream().pipe()의 error 이벤트를 처리하지 않아 uncaughtException 발생. Promise 거부가 아니라 공통 catch에도 잡히지 않음', s: 'fs.readFile()로 바꿔 읽기 실패를 오류 응답으로 처리', commit: '574618f' },
        { t: '확률이 계산되지 않던 문제', p: '화면의 우천취소 확률이 OpenWeather 강수확률(pop)을 그대로 보여줌', c: 'calculator.js의 calculateCancelRisk()가 어떤 화면에도 연결되어 있지 않았음', s: '날씨·날씨 기록 두 화면이 이 함수 하나로 확률을 계산하도록 연결', commit: '01c1c1c' },
        { t: '폴더 정리 중 병합 충돌', p: '원격은 html 폴더를 삭제, 로컬은 같은 파일을 최상단으로 이동해 rename/delete 충돌', c: '두 사람이 같은 목적(html 폴더 정리)을 서로 다른 방식으로 동시에 진행', s: '파일을 보존한 로컬 결과를 채택. 원격대로 지우면 세 HTML 페이지가 사라져 사이트가 멈춤', commit: 'a22346d' },
      ],
      code: [
        { lang: 'js', file: 'js/calculator.js — 모든 화면이 쓰는 우천취소 확률 계산식', src:
`export function calculateCancelRisk(rain3h, pop, code) {
    const hour_Rain = rain3h / 3;          // 3시간 누적 → 시간당 강수량
    if (hour_Rain >= 10) { rainScore = 100; } else if (hour_Rain >= 5) { … }   // 구간별 점수화
    if (code >= 200 && code < 300) bonusScore += 20;   // 뇌우
    if (code >= 502 && code <=504) bonusScore += 15;   // 폭우
    let totalScore = (rainScore * 0.8) + (pop * 0.2) + bonusScore;
    return Math.min(Math.max(Math.round(totalScore), 0), 100);
}` },
        { lang: 'js', file: 'js/weather-service.js — 같은 구장을 동시에 요청하면 한 번만 호출', src:
`if (inFlight[stadiumName]) return inFlight[stadiumName];
const request = requestForecast(stadiumName, place);
inFlight[stadiumName] = request;
try {
  return await request;
} finally {
  delete inFlight[stadiumName];  // 남겨두면 다시 시도 못 함
}` },
      ],
    },
    {
      no: '02', title: '팔자인생', en: 'Saju Life Simulator', img: 'assets/w02-saju.jpg',
      stack: 'TypeScript · React', lang: 'TypeScript · React · Vite · Node.js',
      people: '1명', period: '2026.10.17 – 2026.11.18',
      purpose: '사주팔자를 뽑고, 타고난 기운과 내 선택으로 한 사람의 일생을 살아 보는 인생 시뮬레이터',
      core: ['React + TypeScript SPA', '정적 프리렌더링·SEO', 'Vitest 테스트', '커뮤니티 서버'],
      links: [
        { label: 'GitHub', text: 'damhyeon/saju-life (비공개)' },
        { label: '배포', text: 'saju-life.vercel.app', href: 'https://saju-life.vercel.app' },
      ],
      deploy: {
        title: '화면은 Vercel, 커뮤니티 서버는 Render로 분리 배포',
        arch: {
          top: ['사용자 브라우저', 'React + TypeScript 화면, 개발 중에는 vite가 /api를 로컬 서버로 넘김'],
          left: ['Vercel', 'saju-life.vercel.app', '빌드 때 페이지별 HTML·사이트맵·RSS 생성', '/play·/life 등은 app.html로 rewrite', '↓ 정적 파일'],
          right: ['Render (Docker)', 'saju-life.onrender.com', '사랑방(커뮤니티) API만 응답', 'DB는 /data 영구 볼륨', '↓ /api 호출'],
        },
        steps: [
          'Vercel에 저장소 연결, ads.txt·사이트맵·robots.txt·RSS를 빌드 산출물에 포함',
          '사랑방 서버만 담는 Dockerfile 작성 — 의존 패키지 없이 서버 파일 하나',
          'Render에 /data 영구 볼륨과 CORS_ORIGIN · TRUST_PROXY · ADMIN_TOKEN 환경 변수 설정',
          '배포된 화면이 Render 서버를 부르도록 API 주소 기본값 지정 (VITE_API_BASE가 우선)',
          'vercel.json: /assets 1년 immutable 캐시, nosniff · Referrer-Policy 헤더',
        ],
        commits: 'abfd51f · 3071b56 · 7cb2616',
      },
      trouble: [
        { t: '서버가 없는데 "없는 글"로 안내', p: '사랑방 서버에 닿지 못했는데 화면이 "없는 글"이라고 안내함', c: '호스팅이 대신 돌려준 JSON 404를 사랑방 서버의 "없는 글"(404) 응답으로 읽음', s: '사랑방 서버의 오류에는 항상 message가 있으므로, message가 없으면 "서버에 닿지 못함"으로 처리', commit: '2431662' },
        { t: '크롤러에 첫 화면만 보이는 문제', p: '애드센스 심사 크롤러에는 사이트의 첫 화면 하나만 보임', c: '해시(#/) 주소와 내용이 빈 HTML — 화면을 브라우저에서만 그림', s: '실제 주소로 바꾸고 옛 #/ 링크는 새 주소로 이동, 빌드 때 페이지별 HTML·사이트맵·RSS 생성', commit: '7cb2616' },
        { t: '광고 겹침과 생년월일 노출', p: '자동 광고가 결정 팝업 위에 뜨고, 사랑방·공유 링크로 태어난 날과 시가 드러날 수 있음', c: '놀이 화면에도 광고 스크립트가 로드되고, 공유 링크 내용이 서버로 가는 주소 부분에 있었음', s: '놀이 화면을 광고 없는 /play 문서로 분리, 생년월일시는 저장·전송하지 않고 공유 내용은 서버로 가지 않는 # 뒤로 이동', commit: '8ec19f1' },
      ],
      code: [
        { lang: 'docker', file: 'Dockerfile — 사랑방 서버만 담는다', src:
`FROM node:24-slim
WORKDIR /app
COPY server/index.mjs server/index.mjs
ENV NODE_ENV=production PORT=8787 DATA_DIR=/data
EXPOSE 8787
CMD ["node", "server/index.mjs"]` },
        { lang: 'js', file: 'src/community/api.ts — 화면과 서버의 주소가 다르다', src:
`const SERVER = 'https://saju-life.onrender.com';
const SITE_HOST = 'saju-life.vercel.app';
const fallback = typeof location !== 'undefined'
  && location.hostname === SITE_HOST ? SERVER : '';
const BASE = String(import.meta.env.VITE_API_BASE || fallback)
  .replace(/\\/+$/, '');` },
        { lang: 'js', file: 'src/community/api.ts — 사랑방 서버의 오류와 호스팅의 404를 구분', src:
`if (!res.ok) {
  const message = (data as { message?: unknown } | null)?.message;
  // 사랑방 서버의 오류에는 늘 message가 있다. 없으면 호스팅의 JSON 404처럼 다른 것이 답한 것이니
  // "없는 글"(404)로 읽지 않고 서버에 닿지 못한 것으로 본다.
  if (typeof message !== 'string') throw new TalkError(0, UNREACHABLE);
  throw new TalkError(res.status, message);
}` },
      ],
    },
    {
      no: '03', title: 'PDFSkills', en: 'Browser PDF Toolkit', img: 'assets/w03-pdfskills.jpg',
      stack: 'JavaScript · pdf-lib', lang: 'JavaScript · Vite · pdf-lib · PDF.js',
      people: '1명', period: '2026.07.31 – 2026.08.14',
      purpose: '설치 없이 브라우저에서 이미지→PDF 변환, PDF 합치기·분할·암호 설정·뷰어를 쓰는 무료 도구. 파일은 서버로 전송되지 않음',
      core: ['클라이언트 사이드 파일 처리', '다국어(i18n)', 'SEO·사이트맵 자동화'],
      links: [{ label: 'GitHub', text: 'github.com/damhyeon/PDF_Skills', href: 'https://github.com/damhyeon/PDF_Skills' }],
    },
    {
      no: '04', title: '스터디카페 좌석 관리', fullTitle: '스터디카페 좌석 관리 시스템', en: 'Study Cafe Seat Manager', img: 'assets/w04-studycafe.jpg',
      stack: 'React · Express · MySQL', lang: 'JavaScript · React · Node.js(Express) · MySQL',
      people: '1명', period: '2026.10.31 – 2026.12.14',
      purpose: '회원은 시간권을 구매해 좌석에 입실·퇴실·이동하고, 관리자는 좌석·상품·회원·이용 내역을 관리하는 스터디카페 웹사이트',
      core: ['DB 설계(ERD)와 트랜잭션', 'REST API 계층 구조', 'JWT 인증·관리자 권한 분리'],
      links: [],
    },
    {
      no: '05', title: 'MDConvert', en: 'Anything → Markdown', img: 'assets/w05-mdconvert.jpg',
      stack: 'JavaScript · OCR', lang: 'JavaScript · Vite · Tailwind CSS',
      people: '1명', period: '2026.07.09 – 2026.08.02',
      purpose: 'HTML·DOCX·PDF·이미지(OCR)·CSV·소스코드를 업로드 없이 브라우저 안에서 마크다운으로 변환',
      core: ['다양한 파일 형식 파싱 (Turndown·Mammoth·PDF.js)', '이미지 OCR (Tesseract.js)', '개인정보 보호형 클라이언트 설계'],
      links: [{ label: 'GitHub', text: 'damhyeon/ALL_MD (비공개)' }],
    },
    {
      no: '06', title: 'MOGU', en: 'Allergy Card for Travelers', img: 'assets/w06-mogu.jpg', tall: true,
      stack: 'HTML · CSS · JavaScript', lang: 'HTML · CSS · JavaScript',
      people: '1명', period: '2026.09.30 – 2026.10.13',
      purpose: '일본 식당에서 내 알레르기 식품을 카드로 골라 직원에게 일본어로 보여 주는 모바일 웹',
      core: ['모바일 우선 UI', '다국어 전환', '직원 응답 흐름 설계'],
      links: [{ label: 'GitHub', text: 'github.com/damhyeon/JP_project', href: 'https://github.com/damhyeon/JP_project' }],
    },
    {
      no: '07', title: '마킹 · ADsP/SQLD', fullTitle: '마킹 · ADsP / SQLD 학습', en: 'sqldadsp.app', img: 'assets/w07-marking.jpg',
      stack: 'JavaScript · Python', lang: 'JavaScript · CSS · Python(빌드 도구)',
      people: '1명', period: '2026.11.26 – 2026.12.11',
      purpose: 'ADsP·SQLD 이론, 회차별 모의고사, 오답노트, OX 퀴즈, 학습 기록을 제공하는 자격증 학습 사이트',
      core: ['학습 UX 설계', '브라우저 저장소 기반 학습 기록', '공개용 빌드 파이프라인', 'SEO·구조화 데이터'],
      links: [
        { label: 'GitHub', text: 'damhyeon/marking-study (비공개)' },
        { label: '배포', text: 'sqldadsp.app', href: 'https://sqldadsp.app' },
      ],
    },
    {
      no: '08', title: '쇼츠 자동화', fullTitle: '유튜브 쇼츠 자동 제작·업로드', en: 'Shorts Automation Pipeline', img: 'assets/w08-shorts.jpg', tall: true,
      stack: 'Python · GitHub Actions', lang: 'Python · GitHub Actions · YouTube API',
      people: '1명', period: '2026.11.20 – 2026.11.26',
      purpose: '동물 영상 클립을 1080×1920 쇼츠(레이아웃·자막·말풍선)로 편집하고 제목·설명·태그를 만들어 GitHub Actions로 유튜브에 자동 업로드',
      core: ['영상 편집 자동화', 'CI/CD 파이프라인 (GitHub Actions)', '채널별 설정 분리'],
      links: [{ label: 'GitHub', text: 'damhyeon/cute_animal (비공개)' }],
      pipeline: true,
      trouble: [
        { t: '업로드 할당량 초과', p: 'YouTube API 하루 할당량(10,000 units)으로는 약 6개만 올라가고, 넘으면 업로드가 실패함', c: '할당량은 채널이 아니라 Google Cloud 프로젝트 단위라 같은 OAuth 클라이언트를 쓰는 채널끼리 나눠 씀', s: '한 번에 최대 6개(MAX_PER_RUN), 한도 오류면 실행을 멈추고 항목은 대기로 남겨 3시간 뒤 cron이 이어서 처리, 항목별 재시도는 3회(MAX_ATTEMPTS)', commit: 'README · scripts/youtube_upload.py' },
        { t: '자동 업로드의 정책 위반 위험', p: '사람이 확인하지 않고 올라가는 영상이 스팸·오해 소지·반복 콘텐츠로 분류될 수 있음', c: '메타데이터를 만드는 코드에 YouTube 정책 기준의 검사가 없었음', s: 'policy.py가 해시태그·키워드 반복·금지어, 제목과 클립 불일치, 고정 설정(AI 사용 아님·아동용 아님·카테고리 15), 이전 업로드와 겹치는 제목·설명을 검사해 하나라도 걸리면 업로드 차단', commit: '55e1ce9' },
        { t: '모음 영상에서 동물이 화면 밖으로', p: '여러 클립을 이어 붙인 모음 영상에서 장면이 바뀌면 동물이 세로 화면 틀 밖으로 잘림', c: '자르기(crop) 위치가 영상 전체에 하나로 고정됨', s: 'job.json "focus"에 장면별 시작 시각과 x·y를 적으면 ffmpeg crop의 x·y를 시간식으로 바꿔 장면마다 위치 이동, 미리보기도 같은 오프셋으로 맞춤', commit: 'fa9ead4' },
      ],
      code: [
        { lang: 'yaml', file: '.github/workflows/publish.yml (요약)', src:
`on:
  push:
    paths: ["queue/**"]
  schedule:
    - cron: "23 */3 * * *"   # 3시간마다 재시도
  workflow_dispatch:
    inputs: { dry_run: ... }
concurrency:
  group: publish
env:
  YT_CLIENT_ID:     \${{ secrets.YT_CLIENT_ID }}
  YT_CLIENT_SECRET: \${{ secrets.YT_CLIENT_SECRET }}
  YT_REFRESH_TOKEN: \${{ secrets.YT_REFRESH_TOKEN }}
  MAX_PER_RUN: 6
  MAX_ATTEMPTS: 3
run: python scripts/run_queue.py` },
        { lang: 'py', file: 'scripts/youtube_upload.py — 한도 오류는 실행 전체를 멈추고, 항목은 대기로 남긴다', src:
`except HttpError as e:
    if reason in ("quotaExceeded", "uploadLimitExceeded", "rateLimitExceeded") or status == 429:
        raise FatalError(f"YouTube limit hit ({reason or status}); will retry next run")
    if status in (500, 502, 503, 504) and tries < 5:
        tries += 1; time.sleep(2 ** tries); continue      # 서버 오류는 지수 백오프로 재시도` },
      ],
    },
    {
      no: '09', title: 'TAG→IN', en: 'Team Project', img: null,
      stack: 'TypeScript · Electron · NestJS', lang: 'TypeScript · Electron · NestJS',
      people: '팀', period: '—', team: true,
      purpose: '팀 프로젝트 — 상세 내용은 업데이트 예정입니다.',
      core: ['TypeScript', 'Electron', 'NestJS'],
      links: [],
    },
  ],

  pipeline: [
    { tag: 'LOCAL', name: 'new_clip.py', d: '클립 등록, job.json 생성' },
    { tag: 'LOCAL', name: 'make_short.py', d: '세로 영상 렌더, --preview로 미리보기' },
    { tag: 'CHECK', name: 'policy.py', d: '메타데이터·중복 검사 통과해야 진행' },
    { tag: 'PUSH', name: 'publish_item.py', d: 'Release에 영상, queue/에 meta.json push' },
    { tag: 'CI', name: 'publish.yml', d: 'GitHub Actions가 큐 처리' },
    { tag: 'DONE', name: 'YouTube', d: 'Data API로 업로드' },
  ],
  pipelinePoints: [
    ['큐 = 저장소 폴더', 'queue/**에 meta.json을 push하면 그 자체가 업로드 예약. 별도 DB·서버 없이 git이 큐 역할'],
    ['영상은 Release에', '큰 mp4는 저장소가 아닌 GitHub Release 자산으로 올려 저장소를 가볍게 유지'],
    ['세 가지 실행 경로', '큐 push 즉시 · 3시간마다 cron 재시도 · 수동 실행(dry_run으로 실제 업로드 없이 점검)'],
    ['동시 실행 방지', 'concurrency group으로 한 번에 하나만 돌아 같은 영상이 두 번 올라가지 않음'],
    ['비밀 값', 'get_token.py가 OAuth refresh token을 받아 gh로 저장소 Secrets에 바로 저장, 화면·파일에 출력하지 않음'],
  ],

  records: {
    gallery: [
      { img: 'assets/r-mos.jpg', t: 'MOS Excel Associate', d: '2025.08' },
      { img: 'assets/r-history.jpg', t: '한국사능력검정시험 1급', d: '2026.02' },
      { img: 'assets/r-cospro.jpg', t: 'COS Pro Java 2급', d: '2026.07' },
      { img: 'assets/r-hyphencon.jpg', t: 'HyphenCon 25', d: 'Action on Insight' },
      { img: 'assets/r-mithon.jpg', t: '2025 미톤 (MITHON)', d: '해커톤' },
    ],
    activities: [
      ['2025', 'HyphenCon 25 (하이픈 컨퍼런스)', 'Hyphen', '컨퍼런스'],
      ['2026', 'HIGHFERENCE', 'High_thon', '컨퍼런스'],
      ['2025 & 2026', '교내 해커톤 (미톤)', '미림마이스터고', '해커톤'],
    ],
    certs: [
      ['2025', 'MOS Excel Associate (M365 Apps)', 'Microsoft', '2025.08.11'],
      ['2026', '한국사능력검정시험 1급', '국사편찬위원회', '제77회'],
      ['2026', 'COS Pro Java 2급', 'YBM', '2026.07.24'],
    ],
  },
};
