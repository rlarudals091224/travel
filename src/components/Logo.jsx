// 여행 플래너 로고 (길 따라가기형). 헤더처럼 진한 배경 위에서 잘 보이도록 흰색으로 그립니다.
export default function Logo({ size = 36 }) {
  return (
    <svg
      className="logo"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="여행 플래너 로고"
    >
      <circle cx="14" cy="46" r="4" fill="#c4b5fd" />
      <path
        d="M14 46 C 24 52, 22 34, 32 36 S 44 22, 50 18"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3.5"
        strokeDasharray="6 5"
        strokeLinecap="round"
      />
      <path
        d="M50 6 c-7 0 -12 5.5 -12 12 c0 9 12 20 12 20 s12-11 12-20 c0-6.5-5-12-12-12z"
        fill="#ffffff"
      />
      <circle cx="50" cy="18" r="4" fill="#5c1680" />
    </svg>
  );
}
