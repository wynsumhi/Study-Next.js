// ============================================================
// 공통 타입 정의
// : 프로젝트 전체에서 사용하는 데이터 구조를 정의
// API 응답, 스토어 상태, 컴포넌트 props 모두 이 타입을 기반으로 작성
// ============================================================

// 계좌 정보 — GET /api/asset/balance 응답의 개별 항목
export interface Account {
  id: string; // 계좌 고유 ID (예: "1", "2")
  bankName: string; // 은행명 (예: "토스뱅크", "KB국민")
  balance: number; // 현재 잔액 (원 단위, 음수 가능)
}

// 거래 내역 — SSE 스트림에서 받아오거나 낙관적 업데이트로 로컬에 추가하는 항목
export interface Transaction {
  id: string; // 거래 고유 ID
  accountId: string; // 이 거래가 속한 계좌 ID
  type: "DEPOSIT" | "WITHDRAW" | "PENDING"; // 입금 / 출금 / 송금 대기 중
  amount: number; // 거래 금액 (원 단위, 양의 정수)
  description: string; // 거래 설명 (예: "카페", "편의점")
  createdAt: Date; // 거래 발생 시각
}

// 송금 요청 — POST /api/transfer 의 request body 형태
export interface TransferRequest {
  fromAccountId: string; // 출금 계좌 ID
  toBankName: string; // 받는 분 은행명 (예: "토스뱅크")
  toAccountNumber: string; // 받는 분 계좌번호 (예: "1234-5678-9012")
  amount: number; // 송금 금액 (원 단위, 양의 정수)
}
