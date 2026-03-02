# 문제 2. Debounce & Throttle 유틸리티 구현

### 🎯 Mission: Debounce & Throttle 유틸리티 구현

사용자의 과도한 입력(클릭, 스크롤, 타이핑)으로부터 시스템을 보호하기 위해, 실행 횟수를 제어하는 두 가지 핵심 유틸리티 함수를 직접 작성하세요.

### 📋 요구 사항

1. **Debounce (디바운스)**:
   - 마지막 호출이 발생한 후 `wait` 시간이 지날 때까지 추가 호출이 없으면 함수를 실행합니다.
   - 새로운 호출이 들어오면 이전의 대기 상태를 취소하고 다시 타이머를 시작해야 합니다.
2. **Throttle (쓰로틀)**:
   - 마지막 실행 후 `wait` 시간 동안 발생하는 추가 호출은 무시합니다.
   - 즉, 정해진 주기마다 최대 한 번만 실행되도록 보장해야 합니다.
3. **공통**:
   - 원래 함수의 인자(arguments)를 그대로 전달할 수 있어야 합니다.
   - `this` 바인딩을 고려하지 않는 화살표 함수 형태도 지원해야 합니다.

### 💡 학습 포인트

- **클로저(Closure)**: `timer`나 `isWaiting` 같은 변수가 함수가 리턴된 후에도 어떻게 살아남아 상태를 유지하는지 이해하세요.
- **타이머 관리**: `clearTimeout`을 적절한 시점에 호출하여 불필요한 실행을 막는 것이 핵심입니다.
- **Rest Parameters**: `...args`를 사용해 원본 함수의 인자를 유연하게 전달하는 방법을 익히세요.

```tsx
/**
 * Day 2: Debounce & Throttle Implementation
 */

// 1. Debounce 함수를 구현하세요.
function debounce<T extends (...args: any[]) => any>(
  fn: T,
  wait: number,
): (...args: Parameters<T>) => void {
  // TODO: 타이머 변수를 클로저로 관리하여 구현하세요.
}

// 2. Throttle 함수를 구현하세요.
function throttle<T extends (...args: any[]) => any>(
  fn: T,
  wait: number,
): (...args: Parameters<T>) => void {
  // TODO: 실행 여부 플래그(flag)를 클로저로 관리하여 구현하세요.
}

// 🧪 테스트 케이스
const logger = (name: string) =>
  console.log(`${name} 실행 - ${new Date().toLocaleTimeString()}`);

const debouncedLog = debounce(logger, 1000);
const throttledLog = throttle(logger, 1000);

// 테스트 실행 (콘솔에서 확인)
console.log("--- 테스트 시작 ---");

// Debounce 테스트: 500ms 간격으로 계속 호출하면 1초 뒤에 '딱 한 번'만 찍혀야 함
for (let i = 0; i < 5; i++) {
  setTimeout(() => debouncedLog("Debounce"), i * 500);
}

// Throttle 테스트: 100ms 간격으로 계속 호출해도 1초마다 한 번씩만 찍혀야 함
const interval = setInterval(() => throttledLog("Throttle"), 100);
setTimeout(() => clearInterval(interval), 3000);
```

### 문제 의도

### 1. 실무적 의도: "내 서버와 브라우저를 지키는 방패" (성능 최적화)

사용자는 우리가 생각하는 것보다 훨씬 빠르고 자비 없이 이벤트를 발생시킵니다. 이 미션은 무방비 상태의 앱에 '제어 장치'를 다는 훈련입니다.

- **디바운스(Debounce)의 의도: "불필요한 API 호출(비용) 막기"**
  - 사용자가 'ㅎ', '하', '핡', '할', '할루'를 타이핑할 때마다 백엔드 서버로 검색 API 요청을 보내면 서버가 터지거나 엄청난 클라우드 요금이 청구될 수 있습니다.
  - 디바운스는 **"사용자가 타이핑을 멈출 때까지 기다렸다가 딱 한 번만 검색하자!"**라는 최적화의 핵심입니다.
- **쓰로틀(Throttle)의 의도: "브라우저 렌더링 과부하 막기"**
  - React로 화면을 그릴 때, 스크롤을 내리거나 창 크기를 조절하는 이벤트는 1초에 수백 번씩 발생합니다.
  - 그때마다 복잡한 애니메이션을 다시 계산하거나 무한 스크롤 데이터를 불러오면 화면이 뚝뚝 끊기게 됩니다(프레임 드랍).
  - 쓰로틀은 **"아무리 마우스를 미친 듯이 굴려도 무조건 0.1초에 한 번만 화면을 계산해!"**라며 브라우저의 숨통을 트여주는 역할을 합니다.

---

### 2. 기술적 의도: "자바스크립트 코어 근육 단련"

문제의 `💡 학습 포인트`에 적힌 세 가지는 자바스크립트/타입스크립트를 다루는 사람이라면 반드시 넘어야 할 산들입니다. 이 미션은 그 산들을 한 번에 넘게 해 줍니다.

- **클로저(Closure)의 완벽한 이해**
  - 가장 중요한 의도입니다. 함수가 실행되고 끝났는데도, 그 안에 있던 변수(`timeoutID`, `isWaiting`)가 사라지지 않고 살아남아 **상태를 기억**하게 만드는 마법을 직접 체험하게 합니다. 전역 변수를 쓰지 않고도 데이터를 안전하게 숨기고 관리하는 방법을 가르쳐 줍니다.
- **고차 함수(Higher-Order Function) 패턴 숙달**
  - "함수를 받아서, 새로운 능력(기다림, 쿨타임)이 추가된 **새로운 함수를 반환**한다"는 패턴은 React의 커스텀 훅(Hooks)이나 각종 라이브러리에서 숨 쉬듯이 쓰이는 구조입니다.
- **가변 인자(`...args`)와 타입스크립트 제네릭(`T`)의 활용**
  - 내가 만든 유틸리티 함수가 어떤 형태의 원본 함수(`fn`)를 받더라도, 원래 받던 파라미터(이름, 이벤트 객체 등)를 잃어버리지 않고 **그대로 토스**해 주는 유연한 구조를 짤 수 있는지 묻는 것입니다.

### 문제 풀이

```tsx
/**
 * Day 2: Debounce & Throttle Implementation
 */

// 1. Debounce 함수를 구현하세요.
function debounce<T extends (...args: any[]) => any>(
  fn: T,
  wait: number,
): (...args: Parameters<T>) => void {
  // TODO: 타이머 변수를 클로저로 관리하여 구현하세요.
  let timeoutID: number;
  return function (...args) {
    if (timeoutID) {
      clearTimeout(timeoutID);
    }
    timeoutID = setTimeout(() => {
      fn(...args);
    }, wait);
  };
}

// 2. Throttle 함수를 구현하세요.
function throttle<T extends (...args: any[]) => any>(
  fn: T,
  wait: number,
): (...args: Parameters<T>) => void {
  // TODO: 실행 여부 플래그(flag)를 클로저로 관리하여 구현하세요.
  let isWaiting: boolean = false;
  return function (...args) {
    if (!isWaiting) {
      fn(...args);
      isWaiting = true;
      setTimeout(() => {
        isWaiting = false;
      }, wait);
    }
  };
}

// 🧪 테스트 케이스
const logger = (name: string) =>
  console.log(`${name} 실행 - ${new Date().toLocaleTimeString()}`);

const debouncedLog = debounce(logger, 1000);
const throttledLog = throttle(logger, 1000);

// 테스트 실행 (콘솔에서 확인)
console.log("--- 테스트 시작 ---");

// Debounce 테스트: 500ms 간격으로 계속 호출하면 1초 뒤에 '딱 한 번'만 찍혀야 함
for (let i = 0; i < 5; i++) {
  setTimeout(() => debouncedLog("Debounce"), i * 500);
}

// Throttle 테스트: 100ms 간격으로 계속 호출해도 1초마다 한 번씩만 찍혀야 함
const interval = setInterval(() => throttledLog("Throttle"), 100);
setTimeout(() => clearInterval(interval), 3000);
```

- [클로저](https://www.notion.so/31274652966680b6b4b8d5e1e2dba2b0?pvs=21) 사용
  ```jsx
  const debouncedLog = debounce(logger, 1000);
  const throttledLog = throttle(logger, 1000);
  ```
  `debouncedLog, throttledLog` 함수는 `debounce throttle` 를 할당했다
  `return`에 대해 할당되었다 → 해당 함수 외부에 있는 `timeoutID`와 `isWaiting` 는 내부에서 사용하고 있기 때문에 클로저로 연결이 되어 있다.
- [나머지 매개변수](https://www.notion.so/31274652966680aebe8def02c97206d8?pvs=21)
  `<T extends (...args: any[]) => any>`
  `T` : 제네릭 타입 설정
  `extends` : 제네릭 타입 제한/조건
  `...args: any[]` : 모든 매개변수의 목록을 의미
  `=> any` : 반환 타입은 어떤 것이든 가능함
