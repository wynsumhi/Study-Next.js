# 📋 문제 1. 실시간 주식 상세 및 주문 시스템 최종 명세서

## 1. 시스템 뷰 (View Structure)

```tsx
[ Stock Detail ] 삼성전자 (005930) (실시간 연결 상태: 🟢)
-----------------------------------------------------------
[ 현재가 ] 72,400원 (▲ 1,200원, +1.69%)

실시간 호가창 (OrderBook)       |  주문 및 자산 (Order/Asset)
------------------------------|------------------------------
[매도] 72,600  1,240주         |  [내 자산 현황 (UserBalance)]
[매도] 72,500    850주         |  - 가용 잔액 : 15,240,500원
[매도] 72,400  3,100주 (▼)     |  - 보유 수량 : 120주
------------------------------|------------------------------
[매수] 72,300  2,150주 (▲)     |  [주문 입력창 (OrderForm)]
[매수] 72,200  1,100주         |  - 가격 : [ 72,400 ] (원)
[매수] 72,100    980주         |  - 수량 : [   10   ] (주)
                              |  - 최대 : 210주 가능
------------------------------|------------------------------
[버튼: 매수하기] (Red)          |  [버튼: 매도하기] (Blue)
(클릭 시 즉시 주문 전송 및 내 자산 정보 실시간 Refetch 실행)
-----------------------------------------------------------
```

## 2. 상세 API 명세 (API Specification)

### A. 실시간 호가 정보 조회 (GET)

```tsx
- Endpoint: /api/stocks/{symbol}/orderbook
- Response:
  {
    "symbol": "string",
    "orderbook": {
      "a": [[price, volume], ...], // 매도 호가 (Asks)
      "b": [[price, volume], ...], // 매수 호가 (Bids)
      "lastPrice": number
    }
  }
```

### B. 주식 주문 제출 (POST)

```tsx
- Endpoint: /api/order/submit
- Payload:
  {
    "symbol": "string",
    "price": number,
    "quantity": number,
    "side": "BUY" | "SELL"
  }
- Success: 200 OK { "status": "success", "orderId": "string" }
- Error: 403 Forbidden (잔액 부족), 400 Bad Request (수량 오류)
```

### C. 사용자 자산 및 종목 보유 현황 조회 (GET)

```tsx
- Endpoint: /api/user/balance/{symbol}
- Response:
  {
    "userAccount": {
      "availableBalance": number, // 가용 현금
      "holdings": number          // 해당 종목 보유 수량
    }
  }
```

## 3. 핵심 비즈니스 로직 (Core Logic)

### [데이터 흐름 및 동기화]

1. 사용자 입력: useOrderForm 훅이 price, quantity 상태 관리 및 실시간 maxQuantity 계산.
2. 주문 실행: useOrderAction 훅이 POST 요청 처리 및 isPending 상태로 중복 클릭 방지.
3. 상태 동기화: 주문 성공 응답 직후 await refetch()를 호출하여 전역 스토어의 자산 정보 최신화.
4. UI 갱신: 리액트 상태 변화에 따라 UserBalance 컴포넌트와 OrderForm의 최대 수량이 즉시 반영됨.

### [기술적 결정 사항]

- Next.js 대응: Hooks 및 인터랙션이 포함된 모든 파일 최상단에 "use client" 명시.
- 관심사 분리: 주문 로직(Action)과 폼 상태(Form)를 분리하여 코드 재사용성 및 유지보수성 확보.
- 안정성: try-catch-finally 블록을 통해 에러 핸들링 및 로딩 상태의 확실한 해제 보장.
