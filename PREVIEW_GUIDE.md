# 김슬기 홈페이지 · 매거진 포트폴리오 미리보기

## 주소
- **최신 챕터형 시안:** https://amsaja.github.io/amsaja06/preview.html
- **동일한 독립 테스트 페이지:** https://amsaja.github.io/amsaja06/preview-book.html
- **이전 3차 시안 보관:** https://amsaja.github.io/amsaja06/preview-v3.html
- **이전 2차 시안 보관:** https://amsaja.github.io/amsaja06/preview-v2.html
- **현재 공개 홈페이지:** https://amsaja.github.io/amsaja06/

## 이번 시안의 작동 방식
- 첫 화면은 **표지 + 6개 챕터 목차**입니다. 클릭하면 해당 챕터로 바로 이동합니다.
- 상단 **목차 / INDEX**는 어느 챕터에서도 표지로 돌아갑니다.
- 챕터 하단의 **PREVIOUS / NEXT**로 앞뒤 장을 넘깁니다.
- 전환은 짧은 수평 이동 효과로 구현했습니다. 챕터 내부는 일반적인 세로 스크롤입니다.
- 각 챕터 URL의 해시(`#books` 등)를 복사할 수 있고, 브라우저 뒤로 가기와 앞으로 가기를 지원합니다.
- 사용자의 기기에서 '동작 줄이기'를 설정하면 애니메이션을 최소화합니다.

## 6개 챕터
1. NOW — 장편 『헤이, 홈』과 연재 회차
2. BOOKS — 단행본과 해외 번역
3. WRITING — 단편소설과 칼럼
4. ABOUT — 작가 소개, 수상·선정, 주요 활동과 추천사
5. ENCOUNTERS — 강연·수업, 기사·인터뷰, 연락처
6. ARCHIVE — 전체 기록 검색과 분야별 필터

## 수정 파일
- `preview.html` — 새 챕터형 시안
- `preview-book.html` — 동일 시안의 독립 테스트 URL
- `assets/folio.css` — 새 시안 전용 반응형 스타일
- `assets/folio.js` — 챕터 이동, 작품·이력 렌더링, 아카이브 검색

기존 공개 홈페이지의 `index.html`, `archive.html`, `assets/style.css`, `assets/app.js`는 수정하지 않았습니다.

## 콘텐츠 갱신
| 자료 | 수정할 파일 |
| --- | --- |
| 단행본·단편·장편 연재 회차 | `data/works.json` |
| 해외 번역판 | `data/translations.json` |
| 칼럼 | `data/columns.json` |
| 수상·선정 | `data/awards.json` |
| 필진·활동 | `data/selected.json` |
| 강연·수업 | `data/talks.json` |
| 기사·인터뷰 | `data/press.json` |
| 추천사 | `data/blurbs.json` |
| 프로필·연락처 | `data/profile.json` |
| 책 표지 대체 이미지 | `data/preview-config.json` |

**주의:** 위 JSON 파일은 공개 홈페이지와 미리보기에서 함께 사용합니다. 디자인은 독립되어 있지만 데이터를 수정하면 기존 홈페이지에도 콘텐츠 변경이 반영될 수 있습니다.

연재 일정 2026-12-01, 2027-01-01, 2027-02-01은 현재 시안의 `assets/folio.js`에서 표시합니다. 실제 회차 링크는 `data/works.json`의 `serial_novels[].episodes`에서 자동으로 연결됩니다.

## 검증
- HTML의 챕터/목차 링크와 ID 중복 검사
- CSS 구문 괄호 일치, JavaScript 구문 검사
- 실제 JSON을 주입한 렌더링 및 검색, 챕터 라우팅 테스트
- 실제 브라우저의 시각·상호작용 검수는 배포 후 별도로 확인 필요
