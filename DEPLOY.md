# 배포 메모

이 프로젝트는 정적 프론트엔드이므로 아래 플랫폼에 바로 배포할 수 있습니다.

## Vercel

1. GitHub에 푸시
2. Vercel에서 저장소 Import
3. Framework Preset: `Vite`
4. Build Command: `npm run build`
5. Output Directory: `dist`
6. 배포 후 배포 주소를 휴대폰에서 열기
7. 크롬 메뉴에서 `홈 화면에 추가` 또는 `앱 설치`

## Netlify

1. 저장소 연결
2. Build command: `npm run build`
3. Publish directory: `dist`

## 사전 확인

- `npm install`
- `npm run build`
- `dist` 폴더 생성 확인

## 다음 확장 포인트

- 학교별 안내 문구/연락처를 JSON 데이터로 분리
- 결과 저장 및 공유 링크
- 실제 상담 연결 폼 또는 외부 링크 연결
- 관리자용 질문지 편집 기능
- Capacitor를 붙여 안드로이드 APK로 포장
