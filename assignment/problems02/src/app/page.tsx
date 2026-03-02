"use client";

// 대시보드 루트 페이지 — Toss 스타일 레이아웃
// 역할: 초기 데이터 로딩, SSE 연결, 송금 처리, 에러 토스트 관리

import { useEffect, useState } from "react";
import { useAssetStore } from "@/store/assetStore";
import { useAssetStream } from "@/hooks/useAssetStream";
import { useTransfer } from "@/hooks/useTransfer";
import { formatKoreanCurrency } from "@/utils/formatCurrency";
import AccountList from "@/components/AccountList";
import Timeline from "@/components/Timeline";
import TransferModal from "@/components/TransferModal";

export default function Home() {
  // ── 스토어 ──────────────────────────────────────────────────
  const setAccounts = useAssetStore((state) => state.setAccounts);
  // accounts: 스토어가 바뀔 때마다 자동 리렌더링
  const accounts = useAssetStore((state) => state.accounts);

  // 모달: Account 객체 전체 대신 ID만 저장 → 스토어에서 실시간 파생
  // (stale prop 방지: 잔액이 업데이트돼도 모달이 항상 최신값 표시)
  const [modalAccountId, setModalAccountId] = useState<string | null>(null);
  const modalAccount = accounts.find((a) => a.id === modalAccountId) ?? null;

  // 에러 토스트 (모달 닫힌 후 송금 실패 알림)
  const [errorToast, setErrorToast] = useState<string | null>(null);

  // ── 훅 ──────────────────────────────────────────────────────
  useAssetStream(); // SSE 실시간 스트림 구독
  const { transfer } = useTransfer(); // 송금 비즈니스 로직

  // ── 초기 로딩 ────────────────────────────────────────────────
  useEffect(() => {
    fetch("/api/asset/balance")
      .then((r) => r.json())
      .then(setAccounts);
  }, []); // 마운트 시 한 번만 실행

  // 에러 토스트 3초 후 자동 제거
  useEffect(() => {
    if (!errorToast) return;
    const t = setTimeout(() => setErrorToast(null), 3000);
    return () => clearTimeout(t); // cleanup: 이전 타이머 취소
  }, [errorToast]);

  // ── 계산값 ──────────────────────────────────────────────────
  // reduce: 모든 계좌 잔액 합산
  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

  // ── 핸들러 ──────────────────────────────────────────────────
  async function handleTransfer(params: {
    fromAccountId: string;
    toBankName: string;
    toAccountNumber: string;
    amount: number;
  }) {
    // useTransfer 훅이 낙관적 업데이트 + API 호출 + 롤백을 모두 처리
    const success = await transfer(params);
    if (!success) setErrorToast("송금에 실패했습니다. 잔액이 복구되었습니다.");
  }

  // ── 렌더링 ──────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f7f8fa" }}>

      {/* ── 상단 헤더 (sticky) ── */}
      <header
        style={{
          backgroundColor: "white",
          borderBottom: "1px solid #f0f0f0",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <div
          style={{
            maxWidth: "860px",
            margin: "0 auto",
            padding: "0 24px",
            height: "56px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ fontSize: "18px", fontWeight: "700", color: "#191919" }}>
            내 자산
          </span>
          {/* SSE 연결 상태 표시 */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "13px",
              color: "#1ec800",
              fontWeight: "600",
            }}
          >
            <span
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor: "#1ec800",
                display: "inline-block",
              }}
            />
            실시간
          </div>
        </div>
      </header>

      {/* ── 본문 ── */}
      <main
        style={{ maxWidth: "860px", margin: "0 auto", padding: "20px 24px 40px" }}
      >

        {/* 총 자산 카드 */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "20px",
            padding: "22px 26px",
            marginBottom: "20px",
            boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
          }}
        >
          <div style={{ fontSize: "13px", color: "#8b95a1", marginBottom: "6px" }}>
            총 자산
          </div>
          <div
            style={{
              fontSize: "32px",
              fontWeight: "700",
              color: "#191919",
              letterSpacing: "-1px",
              lineHeight: 1.2,
            }}
          >
            {formatKoreanCurrency(totalBalance)}
          </div>
        </div>

        {/* 계좌 목록 + 거래내역 — 2열 레이아웃 */}
        <div style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
          {/* 왼쪽: 계좌 목록 (고정 너비) */}
          <div style={{ width: "310px", flexShrink: 0 }}>
            <AccountList
              onTransfer={(account) => setModalAccountId(account.id)}
            />
          </div>

          {/* 오른쪽: 실시간 거래내역 (나머지 공간 채우기) */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <Timeline />
          </div>
        </div>
      </main>

      {/* ── 송금 모달 (바텀시트) ── */}
      {modalAccount && (
        <TransferModal
          account={modalAccount} // 스토어에서 실시간 파생된 최신 계좌 정보
          onClose={() => setModalAccountId(null)}
          onTransfer={handleTransfer}
        />
      )}

      {/* ── 에러 토스트 (3초 자동 제거) ── */}
      {errorToast && (
        <div
          style={{
            position: "fixed",
            bottom: "32px",
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: "#191919",
            color: "white",
            padding: "13px 22px",
            borderRadius: "12px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
            fontSize: "14px",
            fontWeight: "500",
            zIndex: 2000,
            whiteSpace: "nowrap",
          }}
        >
          ❌ {errorToast}
        </div>
      )}
    </div>
  );
}
