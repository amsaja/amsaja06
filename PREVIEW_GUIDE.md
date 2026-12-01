# 김슬기 홈페이지 — 새로운 미리보기 관리 안내

## 주소
- **새로운 시안:** https://amsaja.github.io/amsaja06/preview.html
- **새 시안 아카이브:** https://amsaja.github.io/amsaja06/preview-archive.html
- **이전 시안 보관:** https://amsaja.github.io/amsaja06/preview-v1.html
- **화려한 2차 시안 보관:** https://amsaja.github.io/amsaja06/preview-v2.html
- **현재 공개 홈페이지:** https://amsaja.github.io/amsaja06/

공개 홈페이지의 `index.html`, `archive.html`, `assets/style.css`, `assets/app.js`는 이번 작업에서 변경하지 않았습니다.

## 콘텐츠 추가 방법

| 추가할 내용 | 수정할 파일 | 미리보기 반영 위치 |
| --- | --- | --- |
| 새 단행본 | `data/works.json` → `books` | 책장, 에디토리얼 카드(선택 시) |
| 새 단편 | `data/works.json` → `short_fiction` | 소설 목록, 에디토리얼 카드(선택 시) |
| 장편 연재 회차 | `data/works.json` → `serial_novels[].episodes` | 첫 화면의 연재 작품과 회차 링크 |
| 해외 번역판 | `data/translations.json` | 책장 아래 번역판 |
| 칼럼 | `data/columns.json` | 칼럼 목록 및 첫 번째 카드 |
| 수상·선정 | `data/awards.json` | 작가 소개의 수상·선정 |
| 필진·활동 | `data/selected.json` | 작가 소개의 활동 |
| 강연·수업 | `data/talks.json` | 강연 주요 이력 및 전체 기록 |
| 기사·인터뷰 | `data/press.json` | 기사·인터뷰와 아카이브 |
| 추천사 | `data/blurbs.json` | 작가 소개 하단 펼치기 |
| 프로필·연락처 | `data/profile.json` | 작가 소개·연락처 |
| 대표작 선택·사진 경로 | `data/preview-config.json` | 메인 비주얼과 대표 카드 |

- 새 책은 `works.json`의 해당 책에 `cover` 경로를 넣으면 책 표지가 표시됩니다. 기존 책의 표지 대체 경로는 `preview-config.json`의 `book_covers`에 지정되어 있습니다.
- `preview-config.json`의 `featured_book`, `featured_fiction`을 수정하면 메인 에디토리얼 카드의 대표 작품이 바뀝니다.
- 장편 연재의 `status`가 `연재 중`인 작품이 상단에 우선 표시됩니다. 회차를 추가하면 읽기 링크가 자동으로 늘어납니다.
- 자료 파일은 기존 공개 홈페이지와 **공유**하므로, 이 JSON 파일을 수정하면 기존 홈페이지에도 해당 콘텐츠 변경이 반영될 수 있습니다. 디자인은 독립되어 있습니다.

## 디자인 구조
- `preview.html` — 새 포트폴리오 구조
- `assets/preview-v3.css` — 색상, 글꼴, 배치, 모바일 반응형
- `assets/preview-v3.js` — JSON 데이터 렌더링
- `preview-archive.html` — 새 디자인 아카이브 (기존 `assets/archive.js` 사용)

## 점검 항목
- 모바일 320/375/390/430px, 태블릿 768px, PC 1280/1440px
- 메뉴, 회차 링크, 책 표지, 강연 이력 펼치기, 아카이브 검색·필터
- 대비, 키보드 이동, 이미지 대체 텍스트, 줄바꿈, 가로 스크롤

디자인을 승인하기 전에는 공개 홈페이지 파일로 복사하거나 병합하지 않습니다.

## 디자인 3차 정리
- 배경은 따뜻한 흰색, 본문은 검정, 강조는 코럴 한 색상으로 통일했습니다.
- 자동 움직임, 스티커, 회전된 사진, 제각각인 카드 배경색을 제거했습니다.
- 메인에서는 일부 대표 기록만 보여주고 전체 목록은 아카이브에서 검색합니다.
