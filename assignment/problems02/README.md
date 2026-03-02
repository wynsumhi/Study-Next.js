# 📝 문제 2. Toss FE Challenge: Real-time Asset 'Live Pulse' Dashboard

## 1. 개요 (Introduction)

토스(Toss)는 사용자에게 '금융의 실시간성'을 제공하여 깊은 신뢰를 구축합니다. 본 과제는 초당 수십 건의 트랜잭션이 발생하는 극한의 환경에서도 데이터 무결성을 유지하며, 선언적 UI 패턴을 통해 복잡한 비동기 상태를 우아하게 처리하는 대시보드 구현을 목표로 합니다.

---

## 2. 핵심 요구사항 (Core Requirements)

### 🚀 실시간 스트리밍 및 최적화

- **SSE(Server-Sent Events) 처리**: `/api/asset/stream` 스트림을 수신하여 자산 현황을 실시간 업데이트하세요.
- **Atomic Rendering**: 특정 계좌의 잔액이 변할 때 해당 컴포넌트만 업데이트되도록 최적화하세요.
- **Contextual Filtering**:
  - 계좌 리스트에서 특정 계좌를 클릭하면 해당 계좌의 거래 내역만 타임라인에 노출되어야 합니다.
  - 선택 해제 시 다시 전체 계좌의 통합 내역을 실시간 스트리밍으로 보여줍니다.

### 🛡️ 선언적 프로그래밍과 비동기 제어

- **Suspense & ErrorBoundary**: 비동기 데이터 로딩과 에러 처리를 선언적으로 분리하세요.
- **Business Logic 격리**: UI와 데이터 가공 로직(필터링, 포맷팅 등)을 Custom Hook으로 엄격히 분리하세요.

### ⚡ 송금 및 낙관적 업데이트 (Optimistic UI)

- **송금 모달 플로우**:
  - [송금] 클릭 시 출금 계좌가 프리셋된 모달을 노출합니다.
  - 송금 실행 즉시 모달을 닫고, UI상 잔액을 차감하며 타임라인에 '송금 중' 상태를 추가하세요.
- **Rollback 및 정합성**:
  - 송금 실패 시 즉시 잔액을 복구하고 사용자에게 피드백을 줍니다.
  - 낙관적 업데이트 도중 SSE로 들어오는 다른 트랜잭션 데이터와 상태가 충돌하지 않도록 관리하세요.

---

## 3. API Specification

```tsx
### [GET] /api/asset/balance (초기 자산 정보)
- Response (Array):
[
  { "id": "acc_01", "bankName": "토스뱅크", "balance": 5000000 },
  { "id": "acc_02", "bankName": "KB국민은행", "balance": 10240500 }
]

### [SSE] /api/asset/stream (실시간 거래 스트림)
- id: string (거래 ID)
- accountId: string (계좌 ID)
- type: 'DEPOSIT' | 'WITHDRAW'
- amount: number
- description: string

### [POST] /api/transfer (송금 실행)
- Request (application/json):
  {
    "fromAccountId": "string",   // 내 계좌 리스트 중 출금할 계좌의 ID
    "toBankName": "string",      // 받는 사람의 은행명
    "toAccountNumber": "string", // 받는 사람의 계좌번호
    "amount": number,            // 송금 금액
    "description": "string"      // 내 계좌에 남길 메모 (선택)
  }

- Success Response (200 OK):
  {
    "status": "success",
    "transactionId": "string",
    "remainingBalance": number,  // 송금 후 내 계좌의 남은 잔액 (즉시 UI 반영용)
    "updatedAt": "string"
  }

- Error Response:
  - 400 Bad Request: 잔액 부족, 존재하지 않는 수취 계좌, 유효하지 않은 금액
  - 500 Internal Server Error: 은행 점검 중 또는 시스템 오류
```

---

## 4. 실무 역량 평가 항목 (Engineering Excellence)

### 🛠️ 실무 유틸리티 설계 (Toss-Style)

- **formatKoreanCurrency**: 한글 금액 표맷 (예: 1,500,000원)
- **formatRelativeTime**: 상대 시간 (예: 방금 전, 3분 전)
- **useAssetStream**: SSE 연결 및 스트림 데이터 관리 커스텀 훅

### 🔄 비동기 동시성 제어

- **Race Condition 방지**: 다수의 송금 요청이나 스트림 유입 시 순차적 업데이트 보장.
- **Retry 전략**: 스트림 연결 실패 시 지수 백오프(Exponential Backoff) 적용.

---

## 5. 최종 뷰 가이드 (Visual Concept)

```tsx
[Toss Asset] 내 자산 현황 (실시간 연결 상태: 🟢)
-----------------------------------------------------------
[ 총 잔액 ] 15,240,500원

계좌 목록 (List)               |  실시간 타임라인 (Live)
------------------------------|-----------------------------
- 토스뱅크: 5,000,000원 [송금]  |  [필터: 전체내역]
- KB국민 : 10,240,500원 [송금]  |  [출금] 편의점 -3,500원 (방금 전)
                              |  [송금중] 홍길동 -10,000원 (대기)
                              |  [입금] 이자   +120원  (1분 전)

[모달: 송금하기]
- 받는 분 계좌/금액 입력
- [보내기] 버튼 (클릭 시 낙관적 업데이트 즉시 실행)
-----------------------------------------------------------
```
