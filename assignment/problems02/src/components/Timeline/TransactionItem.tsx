// 거래내역 1개 행 (Toss 스타일 아이콘 + 설명 + 금액)
import { Transaction } from "@/types";
import { formatKoreanCurrency } from "@/utils/formatCurrency";
import { formatRelativeTime } from "@/utils/formatRelativeTime";

// ── 카테고리별 아이콘 & 배경색 ───────────────────────────────
// description 에 키워드가 포함되면 매핑, 없으면 type 기본값 사용
const CATEGORY: Record<string, { icon: string; bg: string }> = {
  편의점: { icon: "🏪", bg: "#fff3e0" },
  카페:   { icon: "☕", bg: "#efebe9" },
  이자:   { icon: "💰", bg: "#e8f5e9" },
  급여:   { icon: "💼", bg: "#e3f2fd" },
  식비:   { icon: "🍽️", bg: "#fce4ec" },
  쇼핑:   { icon: "🛍️", bg: "#f3e5f5" },
};

function getIconConfig(t: Transaction): { icon: string; bg: string } {
  if (t.type === "PENDING") return { icon: "🔄", bg: "#fff8e1" };
  for (const [keyword, cfg] of Object.entries(CATEGORY)) {
    if (t.description.includes(keyword)) return cfg;
  }
  return t.type === "DEPOSIT"
    ? { icon: "📥", bg: "#e8f5e9" }
    : { icon: "📤", bg: "#fbe9e7" };
}

interface Props {
  transaction: Transaction;
  isLast: boolean; // true면 하단 구분선 생략
}

export default function TransactionItem({ transaction, isLast }: Props) {
  const isDeposit = transaction.type === "DEPOSIT";
  const isPending = transaction.type === "PENDING";
  const { icon, bg } = getIconConfig(transaction);

  return (
    <div>
      {/* 거래 행 — flex: 아이콘 | 설명+시간 | 금액 */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "14px",
          padding: "14px 20px",
        }}
      >
        {/* 카테고리 아이콘 원형 */}
        <div
          style={{
            width: "44px",
            height: "44px",
            borderRadius: "50%",
            backgroundColor: bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "20px",
            flexShrink: 0,
          }}
        >
          {icon}
        </div>

        {/* 설명 + 상대 시간 */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: "15px",
              fontWeight: "500",
              color: "#191919",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {/* PENDING이면 "송금 중", 아니면 실제 description */}
            {isPending ? "송금 중" : transaction.description}
          </div>
          <div style={{ fontSize: "12px", color: "#8b95a1", marginTop: "2px" }}>
            {isPending
              ? "처리 중..."
              : formatRelativeTime(new Date(transaction.createdAt))}
          </div>
        </div>

        {/* 금액 — 오른쪽 정렬, 입금 파랑 / 출금 빨강 / 대기 주황 */}
        <div
          style={{
            fontSize: "16px",
            fontWeight: "700",
            color: isPending ? "#f59e0b" : isDeposit ? "#3182f6" : "#f04452",
            flexShrink: 0,
            textAlign: "right",
          }}
        >
          {/* PENDING은 부호 생략 */}
          {!isPending && (isDeposit ? "+" : "−")}
          {formatKoreanCurrency(transaction.amount)}
        </div>
      </div>

      {/* 구분선 — 마지막 항목은 생략 */}
      {!isLast && (
        <div
          style={{
            height: "1px",
            backgroundColor: "#f5f5f5",
            margin: "0 20px",
          }}
        />
      )}
    </div>
  );
}
