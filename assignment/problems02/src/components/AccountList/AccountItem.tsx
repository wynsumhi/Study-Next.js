import { Account } from "@/types";
import { formatKoreanCurrency } from "@/utils/formatCurrency";

// ── 은행별 브랜드 컬러 ─────────────────────────────────────
// 각 은행의 공식 브랜드 컬러입니다. 없는 은행은 회색 폴백.
const BANK_COLORS: Record<string, string> = {
  토스뱅크: "#3182f6",
  KB국민: "#f0b429",
  신한: "#1565c0",
  우리: "#007bc7",
  하나: "#009dc2",
  카카오뱅크: "#3c1e1e",
  NH농협: "#0d8a3e",
};

function getBankColor(bankName: string): string {
  return BANK_COLORS[bankName] ?? "#8b95a1";
}

interface Props {
  account: Account;
  isSelected: boolean;
  onSelect: (id: string | null) => void;
  onTransfer: (account: Account) => void;
}

export default function AccountItem({
  account,
  isSelected,
  onSelect,
  onTransfer,
}: Props) {
  const color = getBankColor(account.bankName);

  return (
    // 카드 전체를 클릭하면 타임라인 필터가 토글됩니다.
    <div
      onClick={() => onSelect(isSelected ? null : account.id)}
      style={{
        backgroundColor: "white",
        borderRadius: "16px",
        padding: "18px 20px",
        marginBottom: "10px",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: "14px",
        // 선택 상태: 은행 브랜드 컬러 테두리 + 컬러 글로우 그림자
        border: isSelected ? `2px solid ${color}` : "2px solid transparent",
        boxShadow: isSelected
          ? `0 4px 16px ${color}33`
          : "0 2px 8px rgba(0,0,0,0.06)",
      }}
    >
      {/* 은행 뱃지 — 브랜드 컬러 원형에 은행명 첫 글자 */}
      <div
        style={{
          width: "46px",
          height: "46px",
          borderRadius: "50%",
          backgroundColor: color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          fontSize: "17px",
          fontWeight: "700",
          color: "white",
        }}
      >
        {account.bankName[0]}
      </div>

      {/* 계좌 정보 텍스트 */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            marginBottom: "4px",
          }}
        >
          <span style={{ fontSize: "13px", color: "#8b95a1" }}>
            {account.bankName}
          </span>
          {/* 타임라인 필터 활성 상태 뱃지 */}
          {isSelected && (
            <span
              style={{
                fontSize: "11px",
                color: color,
                backgroundColor: `${color}1a`,
                padding: "1px 8px",
                borderRadius: "10px",
                fontWeight: "600",
              }}
            >
              필터 중
            </span>
          )}
        </div>
        <div
          style={{
            fontSize: "20px",
            fontWeight: "700",
            color: "#191919",
            letterSpacing: "-0.5px",
            lineHeight: 1.2,
          }}
        >
          {formatKoreanCurrency(account.balance)}
        </div>
      </div>

      {/* 송금 버튼 — stopPropagation 으로 카드 클릭(필터 토글)과 분리 */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onTransfer(account);
        }}
        style={{
          padding: "8px 16px",
          borderRadius: "20px",
          border: "none",
          backgroundColor: color,
          color: "white",
          fontSize: "13px",
          fontWeight: "600",
          cursor: "pointer",
          flexShrink: 0,
          whiteSpace: "nowrap",
        }}
      >
        송금
      </button>
    </div>
  );
}
