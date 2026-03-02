"use client";

// 송금 폼 UI — Toss 스타일 모달
// 역할: 입력 수집 + 유효성 검사 → 부모에게 결과 전달
// 비즈니스 로직(낙관적 업데이트, API 호출)은 page.tsx 의 useTransfer 훅이 처리

import { useState } from "react";
import { Account } from "@/types";
import { formatKoreanCurrency } from "@/utils/formatCurrency";

interface Props {
  account: Account;
  onClose: () => void;
  onTransfer: (params: {
    fromAccountId: string;
    toBankName: string;
    toAccountNumber: string;
    amount: number;
  }) => void;
}

// 빠른 금액 선택 버튼 목록 (+1만, +5만, +10만, +50만)
const QUICK_AMOUNTS = [10000, 50000, 100000, 500000];

export default function TransferModal({ account, onClose, onTransfer }: Props) {
  const [toBankName, setToBankName] = useState("");
  const [toAccountNumber, setToAccountNumber] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const parsedAmount = Number(amountInput);
  const isValidAmount = amountInput !== "" && !isNaN(parsedAmount) && parsedAmount > 0;

  // 빠른 금액 버튼 클릭 — 현재 입력값에 더하기
  function addAmount(delta: number) {
    const current = Number(amountInput) || 0;
    setAmountInput(String(current + delta));
    setValidationError(null);
  }

  function handleSubmit() {
    setValidationError(null);

    if (!toBankName.trim()) {
      setValidationError("받는 분 은행명을 입력해주세요.");
      return;
    }
    if (!toAccountNumber.trim()) {
      setValidationError("받는 분 계좌번호를 입력해주세요.");
      return;
    }
    // 핵심 수정: 금액이 비어있거나 0 이하면 차단 (Number("") = 0 통과 버그 방지)
    if (!isValidAmount) {
      setValidationError("올바른 금액을 입력해주세요. (1원 이상)");
      return;
    }
    if (parsedAmount > account.balance) {
      setValidationError(
        `잔액 부족 (현재 ${formatKoreanCurrency(account.balance)})`,
      );
      return;
    }

    // 유효성 통과 → 즉시 닫고 부모에 위임 (낙관적 UX)
    onClose();
    onTransfer({
      fromAccountId: account.id,
      toBankName: toBankName.trim(),
      toAccountNumber: toAccountNumber.trim(),
      amount: parsedAmount,
    });
  }

  return (
    // 딤드 배경 — 클릭 시 닫기
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.45)",
        display: "flex",
        alignItems: "flex-end", // 하단에서 슬라이드 업하는 Toss 스타일
        justifyContent: "center",
        zIndex: 1000,
        padding: "0 0 0 0",
      }}
    >
      {/* 모달 본체 */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "white",
          borderRadius: "24px 24px 0 0", // 상단만 둥글게 — 바텀시트 스타일
          width: "100%",
          maxWidth: "480px",
          paddingBottom: "env(safe-area-inset-bottom, 0px)", // 아이폰 노치 대응
          boxShadow: "0 -4px 30px rgba(0,0,0,0.12)",
        }}
      >
        {/* 드래그 핸들 */}
        <div style={{ display: "flex", justifyContent: "center", padding: "12px 0 4px" }}>
          <div
            style={{
              width: "36px",
              height: "4px",
              borderRadius: "2px",
              backgroundColor: "#e8ebee",
            }}
          />
        </div>

        {/* 헤더 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "8px 24px 16px",
          }}
        >
          <span style={{ fontSize: "18px", fontWeight: "700", color: "#191919" }}>
            송금하기
          </span>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: "22px",
              cursor: "pointer",
              color: "#8b95a1",
              lineHeight: 1,
              padding: "4px",
            }}
          >
            ×
          </button>
        </div>

        <div style={{ padding: "0 24px 28px" }}>
          {/* 출금 계좌 정보 */}
          <div
            style={{
              backgroundColor: "#f7f8fa",
              borderRadius: "14px",
              padding: "14px 18px",
              marginBottom: "20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontSize: "12px", color: "#8b95a1", marginBottom: "3px" }}>
                출금 계좌
              </div>
              <div style={{ fontSize: "15px", fontWeight: "600", color: "#191919" }}>
                {account.bankName}
              </div>
            </div>
            {/* 잔액은 스토어에서 실시간 파생된 최신값 */}
            <div style={{ fontSize: "18px", fontWeight: "700", color: "#3182f6" }}>
              {formatKoreanCurrency(account.balance)}
            </div>
          </div>

          {/* 은행명 입력 */}
          <div style={{ marginBottom: "12px" }}>
            <label style={{ display: "block", fontSize: "12px", color: "#8b95a1", marginBottom: "7px" }}>
              받는 분 은행명
            </label>
            <input
              placeholder="예: 토스뱅크, KB국민"
              value={toBankName}
              onChange={(e) => { setToBankName(e.target.value); setValidationError(null); }}
              style={{
                width: "100%",
                padding: "13px 16px",
                border: "1.5px solid #e8ebee",
                borderRadius: "12px",
                fontSize: "15px",
                color: "#191919",
                outline: "none",
                boxSizing: "border-box",
                backgroundColor: "#fafafa",
              }}
            />
          </div>

          {/* 계좌번호 입력 */}
          <div style={{ marginBottom: "12px" }}>
            <label style={{ display: "block", fontSize: "12px", color: "#8b95a1", marginBottom: "7px" }}>
              받는 분 계좌번호
            </label>
            <input
              placeholder="예: 1234-5678-9012"
              value={toAccountNumber}
              onChange={(e) => { setToAccountNumber(e.target.value); setValidationError(null); }}
              style={{
                width: "100%",
                padding: "13px 16px",
                border: "1.5px solid #e8ebee",
                borderRadius: "12px",
                fontSize: "15px",
                color: "#191919",
                outline: "none",
                boxSizing: "border-box",
                backgroundColor: "#fafafa",
              }}
            />
          </div>

          {/* 금액 입력 */}
          <div style={{ marginBottom: "12px" }}>
            <label style={{ display: "block", fontSize: "12px", color: "#8b95a1", marginBottom: "7px" }}>
              금액
            </label>
            <div style={{ position: "relative" }}>
              <input
                placeholder="0"
                type="number"
                min="1"
                value={amountInput}
                onChange={(e) => { setAmountInput(e.target.value); setValidationError(null); }}
                style={{
                  width: "100%",
                  padding: "13px 44px 13px 16px",
                  border: "1.5px solid #e8ebee",
                  borderRadius: "12px",
                  fontSize: "18px",
                  fontWeight: "600",
                  color: "#191919",
                  outline: "none",
                  boxSizing: "border-box",
                  backgroundColor: "#fafafa",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  right: "16px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#8b95a1",
                  fontSize: "15px",
                  pointerEvents: "none",
                }}
              >
                원
              </span>
            </div>

            {/* 한국어 통화 미리보기 */}
            {isValidAmount && (
              <div style={{ fontSize: "13px", color: "#3182f6", fontWeight: "600", marginTop: "6px", paddingLeft: "4px" }}>
                {formatKoreanCurrency(parsedAmount)}
              </div>
            )}

            {/* 빠른 금액 추가 버튼 */}
            <div style={{ display: "flex", gap: "6px", marginTop: "10px" }}>
              {QUICK_AMOUNTS.map((delta) => (
                <button
                  key={delta}
                  onClick={() => addAmount(delta)}
                  style={{
                    flex: 1,
                    padding: "7px 0",
                    borderRadius: "8px",
                    border: "1.5px solid #e8ebee",
                    backgroundColor: "white",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#3182f6",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  +{delta >= 10000 ? `${delta / 10000}만` : delta.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          {/* 유효성 에러 메시지 */}
          {validationError && (
            <div
              style={{
                backgroundColor: "#fff0f1",
                color: "#f04452",
                padding: "10px 14px",
                borderRadius: "10px",
                fontSize: "13px",
                marginBottom: "14px",
                fontWeight: "500",
              }}
            >
              {validationError}
            </div>
          )}

          {/* 버튼 영역 */}
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={onClose}
              style={{
                flex: 1,
                padding: "15px",
                borderRadius: "14px",
                border: "none",
                backgroundColor: "#f7f8fa",
                fontSize: "16px",
                fontWeight: "600",
                cursor: "pointer",
                color: "#4e5968",
              }}
            >
              취소
            </button>
            <button
              onClick={handleSubmit}
              style={{
                flex: 2,
                padding: "15px",
                borderRadius: "14px",
                border: "none",
                backgroundColor: "#3182f6",
                color: "white",
                fontSize: "16px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              보내기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
