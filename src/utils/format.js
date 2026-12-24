// 금액을 "15,000원" 형태로 바꿉니다.
export const formatWon = (value) => `${Number(value || 0).toLocaleString('ko-KR')}원`;

const pad = (n) => String(n).padStart(2, '0');

// Date 객체를 "2026-12-24" 형태 문자열로 바꿉니다. (시차 문제 없이 로컬 날짜 사용)
export const toDateString = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// "2026-12-24" 문자열에 n일을 더한 날짜 문자열을 돌려줍니다.
export const addDaysTo = (dateStr, n) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return toDateString(new Date(y, m - 1, d + n));
};
