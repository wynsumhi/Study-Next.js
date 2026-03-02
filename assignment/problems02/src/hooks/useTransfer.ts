// ============================================================
// 💸 useTransfer — 송금 비즈니스 로직 Custom Hook
//
// UI(TransferModal)와 데이터 처리 로직을 분리하는 것이
// 과제의 핵심 요구사항입니다. 이 훅이 그 역할을 담당합니다.
//
// ✨ 낙관적 업데이트(Optimistic UI) 패턴:
//   1. 사용자가 "보내기"를 누르는 즉시 UI에 반영 (빠른 피드백)
//   2. 동시에 실제 API 호출 (백그라운드)
//   3. API 성공 → 임시 PENDING 거래를 확정된 WITHDRAW로 전환
//   4. API 실패 → 잔액 복원 + 임시 거래 제거 (Rollback)
// ============================================================

import { useState } from "react";
import { useAssetStore } from "@/store/assetStore";

// 이 훅의 transfer() 함수에 넘겨줄 파라미터 타입
interface TransferParams {
  fromAccountId: string;   // 어떤 계좌에서 출금할지
  toBankName: string;      // 받는 사람의 은행명
  toAccountNumber: string; // 받는 사람의 계좌번호
  amount: number;          // 송금할 금액 (원 단위 양의 정수)
}

// 이 훅이 컴포넌트에 돌려주는 값들
interface UseTransferReturn {
  isLoading: boolean;     // 현재 API 요청이 진행 중인지 여부
  error: string | null;   // 가장 최근 에러 메시지 (없으면 null)
  transfer: (params: TransferParams) => Promise<boolean>; // 송금 실행 함수
}

export function useTransfer(): UseTransferReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 스토어 액션들 — 상태를 바꾸는 함수들을 미리 꺼내둡니다.
  // Zustand는 액션 함수의 참조가 안정적(stable)이므로 의존성 배열 걱정 없이 씁니다.
  const updateAccountBalance = useAssetStore((s) => s.updateAccountBalance);
  const addTransaction = useAssetStore((s) => s.addTransaction);
  const updateTransaction = useAssetStore((s) => s.updateTransaction);
  const removeTransaction = useAssetStore((s) => s.removeTransaction);

  async function transfer({
    fromAccountId,
    toBankName,
    toAccountNumber,
    amount,
  }: TransferParams): Promise<boolean> {
    // 중복 요청 방지 — 이미 송금 중이면 무시
    if (isLoading) return false;

    setError(null);

    // ─────────────────────────────────────────────────────────
    // ① 현재 잔액을 "지금 이 순간"의 스토어에서 읽어옵니다.
    //
    // 왜 useAssetStore.getState()를 사용하나요?
    // - 훅(useState, useAssetStore selector)은 렌더 시점의 값을 캡처(closure)합니다.
    // - 비동기 함수 안에서 캡처된 값을 쓰면 "stale closure" 문제가 생길 수 있습니다.
    // - getState()는 항상 최신 스토어 값을 직접 읽어오므로 안전합니다.
    // ─────────────────────────────────────────────────────────
    const liveAccounts = useAssetStore.getState().accounts;
    const account = liveAccounts.find((a) => a.id === fromAccountId);

    if (!account) return false; // 계좌를 찾지 못한 경우 (정상적으로는 발생 안 함)

    const originalBalance = account.balance; // 롤백용 스냅샷 저장
    const tempId = `pending-${Date.now()}`; // 낙관적 업데이트용 임시 ID

    // ─────────────────────────────────────────────────────────
    // ② 낙관적 업데이트 — API 응답을 기다리지 않고 UI 즉시 변경
    // ─────────────────────────────────────────────────────────
    updateAccountBalance(fromAccountId, originalBalance - amount); // 잔액 차감
    addTransaction({
      id: tempId,
      accountId: fromAccountId,
      type: "PENDING", // 아직 서버에서 확정 안 된 상태
      amount,
      description: `${toBankName} ${toAccountNumber}으로 송금`,
      createdAt: new Date(),
    });

    setIsLoading(true);

    try {
      // ③ 실제 API 호출
      const response = await fetch("/api/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fromAccountId,
          toBankName,
          toAccountNumber,
          amount,
        }),
      });

      if (!response.ok) {
        throw new Error("서버 오류가 발생했습니다.");
      }

      // ④ 성공 — PENDING 거래를 확정된 WITHDRAW로 전환
      // 잔액은 이미 낙관적으로 차감되어 있으니 그대로 둡니다.
      updateTransaction(tempId, { type: "WITHDRAW" });
      return true;
    } catch (err) {
      // ⑤ 실패 — Rollback: 잔액 복원 + 임시 거래 제거
      updateAccountBalance(fromAccountId, originalBalance);
      removeTransaction(tempId);

      const message =
        err instanceof Error ? err.message : "송금에 실패했습니다.";
      setError(message);
      return false;
    } finally {
      // 성공/실패 관계없이 로딩 해제
      setIsLoading(false);
    }
  }

  return { isLoading, error, transfer };
}
