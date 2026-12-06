// F1101 · F1102 — 데이터 구조 정의와 전처리
//
// 데이터셋: technology_it (IT 제품 10,000건, JSONL 한 줄에 제품 1건)
//   식별 : product_name (원본 제품명, 끝의 코드까지 그대로 둔다)  + 파생 id (원본 줄 번호)
//   분류 : category (16개)                                       + 파생 brand (보조 분류, 미확인은 null)
//   시간 : release_year (2019~2025년)
//   지표 : price_krw (원), performance_score (점), user_rating (점)
//
// 전처리 원칙
//   - 줄 단위로 파싱하고, 빈 줄은 건너뛰며 형식이 깨진 줄은 줄 번호와 사유를 기록한 뒤 건너뛴다.
//   - 필수 필드·타입·값 범위를 검증한다. 통과하지 못한 줄도 줄 번호와 사유를 기록한다.
//   - id 는 원본 줄 번호(1부터)로 부여한다. 같은 이름의 제품(최대 24건)도 병합하지 않고 각각 유지한다.
//   - brand 는 제품명 첫 단어를 후보로 삼아 아래 매핑표로 정규화한다. 표에 없는 값은 null.
//   - 제품명에서 사양(인치 등)을 뽑지 않는다. 이름 속 사양이 실제와 맞지 않는 사례가 있다.
//   - 가격 IQR 이상치와 평점 10.0 쏠림은 지우거나 고치지 않고 원본 값을 유지한다.

// 필수 필드와 검증 규칙
const FIELDS = {
  product_name: (v) => typeof v === 'string' && v.trim() !== '',
  category: (v) => typeof v === 'string' && v.trim() !== '',
  price_krw: (v) => Number.isInteger(v) && v > 0,
  release_year: (v) => Number.isInteger(v) && v >= 1990 && v <= 2100,
  performance_score: (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 10,
  user_rating: (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 10,
}

// 제품명 첫 단어 → 정규화한 브랜드. 제품 라인명이나 영문 표기가 첫 단어인 경우를 묶는다.
const BRAND_ALIASES = {
  애플워치: '애플',
  에어팟: '애플',
  맥북: '애플',
  아이폰: '애플',
  아이패드: '애플',
  갤럭시: '삼성',
  Samsung: '삼성',
  플레이스테이션: '소니',
  Xbox: '마이크로소프트',
  라즈베리: '라즈베리 파이',
}

// 첫 단어 그대로 브랜드로 인정하는 값 (데이터에서 확인한 제조사)
const KNOWN_BRANDS = new Set([
  '삼성', '애플', 'DJI', '구글', 'NVIDIA', '샤오미', '시놀로지', 'LG', 'ASUS', '로지텍',
  '필립스', '다이슨', '캐논', 'TP-Link', '로보락', '레노버', '아마존', '소니', 'Ubiquiti', '벨킨',
  '넷기어', '닌텐도', 'Autel', 'WD', '후지필름', '핏빗', '젠하이저', 'Intel', 'QNAP', '보스',
  '키크론', '스틸시리즈', 'Arduino', 'Crucial', '니콘', '가민', 'AMD', '레이저', 'Anker',
  '마이크로소프트', '파나소닉', 'UGREEN', '고프로', '커세어', '원플러스', '델', 'Nothing', 'HP', 'MSI',
])

export function normalizeBrand(productName) {
  const first = productName.trim().split(/\s+/)[0]
  if (first in BRAND_ALIASES) return BRAND_ALIASES[first]
  return KNOWN_BRANDS.has(first) ? first : null
}

// 한 줄 = JSON 객체 1개 → { line, row } 배열
// errors 배열을 넘기면 깨진 줄의 { line, reason } 을 담는다.
export function parseJsonl(text, errors = []) {
  const out = []
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = i + 1
    if (raw.trim() === '') return
    try {
      const row = JSON.parse(raw)
      if (row === null || typeof row !== 'object' || Array.isArray(row)) {
        errors.push({ line, reason: 'JSON 객체가 아님' })
        return
      }
      out.push({ line, row })
    } catch (e) {
      errors.push({ line, reason: `JSON 형식 오류: ${e.message}` })
    }
  })
  return out
}

// parseJsonl 결과 → 화면에서 쓸 항목 배열
// errors 배열을 넘기면 검증에 실패한 줄의 { line, reason } 을 담는다.
export function preprocess(rows, errors = []) {
  const items = []
  for (const { line, row } of rows) {
    const bad = Object.entries(FIELDS)
      .filter(([key, ok]) => !ok(row[key]))
      .map(([key]) => key)
    if (bad.length) {
      errors.push({ line, reason: `필드 누락·타입·범위 오류: ${bad.join(', ')}` })
      continue
    }
    items.push({
      id: line,
      product_name: row.product_name,
      category: row.category.trim(),
      price_krw: row.price_krw,
      release_year: row.release_year,
      performance_score: row.performance_score,
      user_rating: row.user_rating,
      brand: normalizeBrand(row.product_name),
    })
  }
  return items
}

// 전처리 전후 건수와 오류 요약 (콘솔·README 기록용)
export function summarize(lineCount, items, errors) {
  return {
    sourceLines: lineCount,
    items: items.length,
    skipped: errors.length,
    errors,
    brandNull: items.filter((it) => it.brand === null).length,
  }
}
