// 분류 묶음: 분류 태그를 다섯 가지 옅은 색으로 구별할 때 쓴다 (main.css 의 --group-*, .tag.group-*)
// 16개 분류를 모두 다른 색으로 칠하면 서로 헷갈리고 산만해서, 비슷한 제품끼리 묶어 같은 색을 쓴다.
const GROUPS = {
  mobile: ['스마트폰', '태블릿', '웨어러블'],
  pc: ['노트북', 'PC 부품', 'PC 주변기기', '스토리지', '개발보드'],
  av: ['카메라', '오디오', '드론'],
  life: ['스마트홈', '가전제품', '네트워크'],
  play: ['콘솔', '액세서리'],
}

// 분류 -> 묶음 이름 (없으면 null)
export const categoryGroup = (category) =>
  Object.keys(GROUPS).find((key) => GROUPS[key].includes(category)) ?? null

// 분류 -> 태그에 붙일 클래스. 사용: <span class="tag" :class="categoryTagClass(item.category)">
export const categoryTagClass = (category) => {
  const group = categoryGroup(category)
  return group ? `group-${group}` : ''
}
