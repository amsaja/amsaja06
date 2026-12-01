# 김슬기 공식 홈페이지 — Clean Archive FINAL

기존 `site.json` 한 파일을 분야별 데이터 파일로 완전히 분리한 운영용 구조입니다.
평소 콘텐츠를 추가하거나 빼는 경우 HTML/CSS를 수정하지 않습니다.

## 파일 구조

```text
index.html
404.html

assets/
  style.css
  app.js
  favicon.svg
  images/
    profile.jpg
    seoul-bookfair-2026.jpg

data/
  profile.json       소개 / 연락처 / SNS
  news.json          최근 소식
  selected.json      주요 활동
  works.json         단행본 / 단편소설
  translations.json  해외 번역판
  awards.json        수상 및 선정
  blurbs.json        추천사
  columns.json       칼럼
  talks.json         강연과 수업
  places.json        오프라인 강연 장소 지도 좌표
  press.json         기사와 인터뷰
  meta.json          마지막 업데이트 날짜
```

## 앞으로 무엇을 수정하면 되나

### 소개 문장이나 연락처
`data/profile.json`

### 최근 소식
`data/news.json`

### 새 단행본 / 단편소설 / 절판 상태
`data/works.json`

### 새 해외 번역판
`data/translations.json`

### 수상·선정
`data/awards.json`

### 추천사
`data/blurbs.json`

### 국제신문 칼럼
`data/columns.json`

### 강연·수업
`data/talks.json`

### 기사·인터뷰
`data/press.json`

### 홈페이지 하단의 마지막 업데이트 날짜
`data/meta.json`

## GitHub에 업데이트하는 법

예를 들어 새 기사가 하나 생겼다면:

1. `press.json`만 수정합니다.
2. GitHub 저장소에서 `data/press.json`을 새 파일로 교체합니다.
3. Commit changes 합니다.
4. 홈페이지를 새로고침합니다.

`assets/app.js`는 JSON 파일을 `cache: "no-store"`로 읽기 때문에
이전처럼 브라우저가 예전 JSON을 오래 보여주는 문제를 줄였습니다.

## 중요한 원칙

- 콘텐츠 추가/삭제 때문에 `index.html`을 수정하지 않습니다.
- 디자인을 바꿀 때만 `assets/style.css`을 수정합니다.
- 데이터 표시 방식이나 새로운 카테고리를 만들 때만 `assets/app.js`와 `index.html`을 수정합니다.
- JSON을 직접 수정할 때는 쉼표와 따옴표 문법에 주의합니다.

이 버전을 앞으로의 기준본으로 사용하세요.


## 통합 아카이브 · 2026.11.04 개편

- 메인 페이지의 아카이브 영역은 **전체 아카이브로 이동하는 간단한 링크**만 보여줍니다.
- 전체 검색/분야별 필터는 `archive.html`에서 제공합니다.
- `assets/archive.js`가 기존 `data/works.json`, `data/columns.json`, `data/talks.json`, `data/press.json`, `data/awards.json`, `data/translations.json`, `data/blurbs.json`을 직접 읽습니다.
- 새 기사·작품·강연을 등록할 때는 **기존 분야별 JSON 파일만** 수정합니다. 아카이브에 같은 정보를 별도로 등록하지 않습니다.
- 메인 페이지의 기사와 인터뷰는 최신 4개만 노출하며, 전체 목록 링크는 `archive.html?category=press`로 연결됩니다.
- 메인의 강연·수업 상세 이력은 접힌 상태로 시작하고, 사용자가 펼쳐서 확인할 수 있습니다.
- 아카이브의 원문 URL은 기존 분야별 데이터의 `url`을 그대로 사용합니다.

*참고:* `data/archive.json`, `data/archive-v3.json`, `assets/archive-linear.js` 등은 과거 페이지용으로 남아 있지만 **현재 메인 페이지와 새 아카이브의 데이터 출처가 아닙니다.**

## 연재 장편소설 관리 (2026.12.01)

- `data/works.json`의 `serial_novels`에서 단행본 출간 전 웹진 연재 장편을 관리합니다.
- 메인 홈페이지 작품 영역의 **장편소설 · 웹진 발표**에 표시되며, 통합 아카이브의 **작품** 필터에도 자동 포함됩니다.
- 『헤이, 홈』은 현재 `연재 중`으로 표기하며, 출판사 미정이라는 표기는 사용하지 않습니다.
- 후속 연재가 공개되면 `episodes`에 회차/공개일/원문 링크를 추가하면 됩니다. 연재 종료 후 `status`를 변경합니다.
- 단행본 출간 시에는 `books`에 출판사·출간 정보를 등록하고 중복된 연재 이력을 어떻게 유지할지 검토합니다.

## 강연과 수업 영역 (2026.12.01 개편)

- 메인의 이중 지도·번호 핀·장소 인덱스를 제거했습니다. `data/places.json`은 현재 메인에서 사용하지 않는 기존 참고 데이터입니다.
- 기존 서울국제도서전 사진과 함께 강연/창작 수업/학교 특강 3개 유형을 요약합니다.
- `data/talks.json` 각 항목의 `highlight_order`를 지정하면 주요 강연 및 수업에 노출됩니다. 같은 기관에 같은 번호를 쓰면 한 항목으로 묶습니다.
- 전체 강연 이력은 기존 데이터를 그대로 읽어 접기/펼치기 목록에 보존됩니다.
- 문의는 `mailto:amsajabooks@naver.com`으로 연결됩니다.


## Playful Literary 리디자인 (2026-12-01, 별도 브랜치)
- 작업 브랜치: `redesign/playful-literary-2026`; 원래 `main` 브랜치는 변경하지 않았습니다.
- 디자인 토큰은 `assets/style.css` 마지막의 `:root`에서 조정합니다. 모바일 브레이크포인트는 900/700/420px입니다.
- 메인 상단의 현재 연재 작품은 `data/works.json`의 `serial_novels`에서 `status: "연재 중"`인 첫 작품을 자동 표시합니다. 새로운 작품을 추가할 때 HTML을 고칠 필요가 없습니다.
- 기존 작품, 강연, 기사, 추천사, 수상, 아카이브 및 JSON 구조는 그대로 유지합니다.
- 배포 전 PC/태블릿/모바일에서 사진 겹침, 수평 스크롤, 링크 및 아카이브 검색을 확인해야 합니다.
