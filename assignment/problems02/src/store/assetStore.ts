// ============================================================
// Zustand 전역 상태 스토어
//: Redux보다 가벼운 상태 관리 라이브러리
// create() 안에서 상태(state)와 액션(action, 상태를 바꾸는 함수)을 한 곳에 모아서 정의
//
// 사용법: const balance = useAssetStore((state) => state.accounts);
// ============================================================

import { create } from "zustand";
import { Account, Transaction } from "@/types";

// 스토어의 전체 구조 타입 정의
interface AssetStore {
  // ── 상태 (State) ──────────────────────────────────────────
  accounts: Account[]; // 내 계좌 목록
  transactions: Transaction[]; // 전체 거래 내역 (최신 순)
  selectedAccountId: string | null; // 타임라인 필터용 선택된 계좌 ID (null = 전체)

  // ── 액션 (Actions) ────────────────────────────────────────
  setAccounts: (accounts: Account[]) => void;

  // 새 거래 추가 (SSE 수신 or 낙관적 업데이트 시 사용)
  addTransaction: (transaction: Transaction) => void;

  // 이미 있는 거래를 수정 (PENDING → WITHDRAW 전환에 사용)
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;

  // 거래 제거 (송금 실패 시 PENDING 트랜잭션 롤백에 사용)
  removeTransaction: (id: string) => void;

  // 타임라인 필터 선택/해제
  setSelectedAccountId: (id: string | null) => void;

  // 특정 계좌 잔액 업데이트 (낙관적 업데이트 or 롤백 시 사용)
  updateAccountBalance: (accountId: string, newBalance: number) => void;
}

export const useAssetStore = create<AssetStore>((set) => ({
  // ── 초기값 ─────────────────────────────────────────────────
  accounts: [],
  transactions: [],
  selectedAccountId: null,

  // ── 액션 구현 ───────────────────────────────────────────────

  // 계좌 목록 전체를 교체 (앱 초기 로딩 시 한 번 호출)
  setAccounts: (accounts) => set({ accounts }),

  // 거래 1건을 맨 앞에 추가 (최신 거래가 위에 보이도록 unshift 효과)
  addTransaction: (transaction) =>
    set((state) => ({
      transactions: [transaction, ...state.transactions],
    })),

  // 특정 id의 거래 일부 필드를 업데이트
  // 예: updateTransaction("pending-123", { type: "WITHDRAW" })
  // → 옵티미스틱 업데이트로 추가한 PENDING을 성공 후 WITHDRAW로 확정할 때 사용
  updateTransaction: (id, updates) =>
    set((state) => ({
      transactions: state.transactions.map((t) =>
        t.id === id ? { ...t, ...updates } : t,
      ),
    })),

  // 특정 id의 거래를 목록에서 제거
  // 예: 송금 실패 시 PENDING 트랜잭션을 없애서 UI를 원래대로 복구
  removeTransaction: (id) =>
    set((state) => ({
      transactions: state.transactions.filter((t) => t.id !== id),
    })),

  // 계좌 선택 (id) or 해제 (null)
  setSelectedAccountId: (id) => set({ selectedAccountId: id }),

  // 계좌 잔액만 교체 — accounts 배열 전체를 새로 만들어 해당 계좌만 변경
  // 이렇게 하면 React가 "accounts 배열이 바뀌었다"는 것을 감지하여 리렌더링합니다.
  updateAccountBalance: (accountId, newBalance) =>
    set((state) => ({
      accounts: state.accounts.map((account) =>
        account.id === accountId
          ? { ...account, balance: newBalance }
          : account,
      ),
    })),
}));
