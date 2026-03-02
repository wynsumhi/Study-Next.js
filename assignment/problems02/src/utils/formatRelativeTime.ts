// 날짜를 토스 스타일의 상대 시간 문자열로 변환합니다.
// 예: "방금 전", "3분 전", "2시간 전", "1일 전"
export function formatRelativeTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  // 토스는 1분 미만을 "방금 전"으로 표시합니다 ("3초 전" 대신)
  if (seconds < 60) return "방금 전";
  if (minutes < 60) return `${minutes}분 전`;
  if (hours < 24) return `${hours}시간 전`;
  return `${Math.floor(hours / 24)}일 전`;
}
