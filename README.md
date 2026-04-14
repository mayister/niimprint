# Niimbot Web Print

Web Bluetooth API를 이용해 브라우저에서 직접 Niimbot 라벨 프린터로 인쇄할 수 있는 정적 웹 도구입니다. 서버 없이 `index.html`만 열면 바로 동작합니다.

## 기능

- **Label Editor** ([editor.html](editor.html)) — 카트리지 크기에 맞춰 캔버스에 텍스트/이미지를 배치하고 1-bit 프리뷰 확인 후 인쇄
  - D 시리즈 / B 시리즈 프리셋 및 커스텀 사이즈 지원
  - 카트리지 RFID 읽기 (지원 기종 한정, 일부 모델은 바코드로 자동 판별)
  - 인쇄 수량/농도(density) 조정
- **Terminal** ([terminal.html](terminal.html)) — 프린터에 raw hex 명령을 보내고 응답을 확인하는 디버그 터미널

## 요구 사항

- **Web Bluetooth API**를 지원하는 브라우저 — Chrome, Edge (데스크톱 권장). iOS Safari는 미지원
- **HTTPS 또는 localhost** 환경 (Web Bluetooth 보안 요구사항). GitHub Pages는 HTTPS이므로 문제 없음
- 지원 프린터: Niimbot D110 계열 (프로토콜 호환 기종)

## 사용법

1. 프린터 전원을 켜고 페어링 모드로 둡니다.
2. `index.html`을 열어 Label Editor 또는 Terminal을 선택합니다.
3. **Connect** 버튼으로 블루투스 장치를 선택합니다.
4. Label Editor에서 라벨 사이즈를 고르고 요소를 배치한 뒤 **Preview → Print** 로 인쇄합니다.

## GitHub Pages 배포

이 저장소는 정적 파일로만 구성되어 있어 GitHub Pages에서 그대로 호스팅할 수 있습니다.

1. GitHub 저장소 **Settings → Pages** 에서 Source를 `main` 브랜치 루트(`/`)로 설정
2. 배포 URL: `https://<user>.github.io/<repo>/`
3. 루트 `index.html`이 자동으로 제공됨

### 점검 결과

- 모든 리소스 경로가 상대 경로(`static/...`, `editor.html`, `terminal.html`)로 작성되어 있어 서브디렉터리 하위 배포에서도 정상 동작
- 외부 의존성(Bootstrap 5.3.3)은 CDN(jsDelivr)에서 HTTPS로 로드되며 SRI 해시 포함
- 서버 사이드 로직/빌드 과정 없음 — 파일을 그대로 푸시하면 배포 완료
- Web Bluetooth는 HTTPS에서만 동작하므로 `github.io` 도메인에서 정상 사용 가능
- 주의: 개인 기기에서 `file://` 로 직접 열면 Web Bluetooth가 차단됨. 로컬 테스트 시 `python -m http.server` 등으로 HTTP 서버를 띄워야 함

## 파일 구조

```
index.html              # 진입 페이지
editor.html             # 라벨 에디터
terminal.html           # 디버그 터미널
static/
  label-editor.js       # 에디터 UI 및 카트리지 DB
  niimbot-d110.js       # Niimbot 프로토콜 / BLE 통신
  niimbot-web-terminal.js
  editor.css, style.css, icon.svg
test_*.html             # 인코딩/PNG/통신 테스트용 페이지 (개발 참고)
```

## 라이선스

별도 표기가 없으면 개인/학습용으로 자유롭게 사용하세요.
