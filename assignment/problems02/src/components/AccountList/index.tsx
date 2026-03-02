// 계좌 목록 섹션 전체
import { Account } from "@/types";
import { useAssetStore } from "@/store/assetStore";
import AccountItem from "./AccountItem";

interface Props {
  onTransfer: (account: Account) => void;
}

export default function AccountList({ onTransfer }: Props) {
  const accounts = useAssetStore((state) => state.accounts);
  const selectedAccountId = useAssetStore((state) => state.selectedAccountId);
  const setSelectedAccountId = useAssetStore(
    (state) => state.setSelectedAccountId,
  );

  return (
    <div>
      {/* 섹션 헤더 */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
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
          계좌
        </h2>
        <span style={{ fontSize: "13px", color: "#8b95a1" }}>
          {accounts.length}개
        </span>
      </div>

      {/* 계좌 카드 목록 */}
      {accounts.map((account) => (
        <AccountItem
          key={account.id}
          account={account}
          isSelected={selectedAccountId === account.id}
          onSelect={setSelectedAccountId}
          onTransfer={onTransfer}
        />
      ))}

      {/* 사용 힌트 */}
      <p
        style={{
          fontSize: "12px",
          color: "#b0b8c1",
          textAlign: "center",
          margin: "4px 0 0",
        }}
      >
        계좌 탭 시 해당 거래만 표시
      </p>
    </div>
  );
}
