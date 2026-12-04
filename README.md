# 11-pjt · IT 제품 분석과 리뷰 커뮤니티

Vue 3와 데이터 시각화를 활용한 SPA입니다. IT 제품 10,000건(`technology_it`)을 둘러보고, 제품군별로 비교·분석하고, 제품에 대한 리뷰 게시글을 남길 수 있습니다.

> 명세서의 기본 서비스 이름은 도서 주제입니다. 하지만 요구사항 기능은 그대로 두고 기능이 쓰는 데이터만 IT 제품으로 바꿨기 때문에, 서비스 이름도 데이터에 맞게 바꿨습니다. 자세한 이유는 아래 "데이터 선택과 구조 분석"에 정리합니다.

## 실행 방법

```sh
cd skeleton
npm install
npm run dev
```

- 데이터 파일: `skeleton/public/data/technology_it.jsonl`
- 심화 기능을 쓸 때만 `skeleton/.env.example`을 `.env`로 복사해 `GMS_KEY`를 채웁니다. `.env`는 저장소에 올리지 않습니다.

## 협업 규칙 (NF1101)

### branch 규칙
- `master`: 항상 실행 가능한 상태를 유지합니다. 직접 commit하지 않고 GitLab MR로만 merge합니다.
- 작업 branch는 최신 `master`에서 만들고, 이름은 `종류/작업명` 형식으로 짓습니다.
  - `chore/` 설정, `feature/` 기능, `docs/` 문서
- **파일 하나는 한 사람만 수정합니다.** 다른 사람이 맡은 파일을 고쳐야 하면 직접 고치지 말고 담당자에게 요청합니다.

| branch | 담당 | 용도 |
|---|---|---|
| `chore/init-setting` | A | 프로젝트 초기 설정, 협업 규칙 |
| `feature/landing-ui` | A | 메인 페이지, 네비게이션, 전역 스타일 |
| `feature/data-state` | B | 데이터 로드·전처리, 공유 상태 |
| `feature/items-ui` | A | 제품 목록·필터·상세 |
| `feature/insights-chart` | B | 시각화 대시보드 |
| `feature/posts` | B | 게시글 작성·목록·상세, 댓글 |
| `docs/readme` | A | 최종 README 정리 |

### commit 규칙
- 형식: `타입: 내용 (요구사항 번호)`
  - 예: `feat: 분류별 비교 차트 구현 (F1113)`
- 타입
  - `feat` 기능
  - `fix` 버그 수정
  - `style` 디자인
  - `refactor` 구조 개선
  - `docs` 문서
  - `chore` 설정
- 기능 하나가 동작하는 단위로 commit하고, 동작하지 않는 상태로는 push하지 않습니다.

## 데이터 선택과 구조 분석 (F1101, F1102)

_작업 3·7에서 작성_

## 시각화 설계와 결과 해석 (F1113~F1115)

_작업 5·7에서 작성_

## 실행 화면

_작업 7에서 작성_

## 협업 기록과 회고

_작업 7에서 작성: branch 운영 점검, GitLab commit 스크린샷, 배운 점·어려웠던 점·느낀 점(A·B)_
