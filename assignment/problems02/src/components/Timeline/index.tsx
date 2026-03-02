import { useAssetStore } from "@/store/assetStore";
import TransactionItem from "./TransactionItem";

export default function Timeline() {
  const transactions = useAssetStore((state) => state.transactions);
  const selectedAccountId = useAssetStore((state) => state.selectedAccountId);
  const setSelectedAccountId = useAssetStore(
    (state) => state.setSelectedAccountId,
  );

  // 선택 계좌가 있으면 해당 계좌 거래만, 없으면 전체
  const filtered = selectedAccountId
    ? transactions.filter((t) => t.accountId === selectedAccountId)
    : transactions;

  return (
    <div>
      {/* 섹션 헤더 */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "14px",
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: "16px",
            fontWeight: "700",
            color: "#191919",
          }}
        >
          거래내역
        </h2>

        {/* 필터 상태 표시 — 활성 시 "해제" 버튼으로 전환 */}
        {selectedAccountId ? (
          <button
            onClick={() => setSelectedAccountId(null)}
            style={{
              padding: "4px 12px",
              borderRadius: "20px",
              border: "1.5px solid #3182f6",
              backgroundColor: "#eff4ff",
              color: "#3182f6",
              fontSize: "12px",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            필터 해제 ×
          </button>
        ) : (
          <span style={{ fontSize: "12px", color: "#8b95a1" }}>전체</span>
        )}
      </div>

      {/* 거래 목록 — 하나의 흰색 카드 안에 리스트 형태 */}
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "16px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          overflow: "hidden", // 자식 요소가 borderRadius 밖으로 나가지 않도록
        }}
      >
        {filtered.length === 0 ? (
          <div
            style={{
              padding: "48px 20px",
              textAlign: "center",
              color: "#b0b8c1",
              fontSize: "14px",
            }}
          >
            거래내역이 없습니다
            <div style={{ fontSize: "12px", marginTop: "6px" }}>
              실시간으로 거래가 들어옵니다
            </div>
          </div>
        ) : (
          filtered.map((transaction, index) => (
            <TransactionItem
              key={transaction.id}
              transaction={transaction}
              isLast={index === filtered.length - 1}
            />
          ))
        )}
      </div>
    </div>
  );
}
