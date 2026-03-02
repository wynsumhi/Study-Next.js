# 문제 1. Retry Logic (Exponential Backoff)

## 📅 Day 1: [비동기 제어] - Retry Logic (Exponential Backoff)

### 🎯 Mission

네트워크 불안정이나 서버의 일시적인 과부하를 대비하여, 실패 시 재시도 간격을 점차 늘리며 다시 시도하는 `retry` 유틸리티 함수를 작성하세요.

### 📋 요구 사항

1. **함수 시그니처**: `retry(fn, retries, delay)`
   - `fn`: Promise를 반환하는 비동기 함수.
   - `retries`: 최대 재시도 횟수.
   - `delay`: 첫 번째 재시도 전 대기 시간(ms).
2. **지수 백오프(Exponential Backoff)**: 재시도할 때마다 대기 시간을 이전의 **2배**로 늘립니다.
3. **최종 결과**:
   - 성공 시: 즉시 결과값(`resolve`)을 반환합니다.
   - 모든 재시도 실패 시: 마지막 발생한 에러를 `throw` 합니다.

### 💡 학습 포인트

- **비동기 루프**: `for` 루프 안에서 `await`를 사용하면 비동기 작업을 순차적으로 제어할 수 있습니다.
- **에러 전파**: 모든 시도가 끝난 후에도 실패했을 때, `catch` 블록에서 마지막 에러를 어떻게 유지하고 던질지 고민해 보세요.
- **제네릭 사용**: 어떤 비동기 함수가 오더라도 대응할 수 있도록 `<T>`를 활용해 보세요.

### 🛠️ 실습 코드 템플릿

```tsx
/**
 * Day 1: Exponential Backoff Retry Logic
 */

// 1. 특정 시간만큼 대기하는 sleep 함수를 먼저 구현하세요.
const sleep = (ms: number): Promise<void> => {
  // TODO: Promise와 setTimeout을 사용하여 구현하세요.
};

// 2. 메인 retry 함수를 구현하세요.
async function retry<T>(
  fn: () => Promise<T>,
  retries: number,
  delay: number,
): Promise<T> {
  // TODO: 루프를 사용하여 재시도 로직을 구현하세요.
  // 에러 발생 시 delay를 2배로 늘리며 sleep을 호출해야 합니다.
}

// 🧪 테스트 케이스 (수정하지 마세요)
let count = 0;
const mockApi = async () => {
  count++;
  console.log(`API 호출 시도... (${count})`);

  // 4번째 호출에서 성공하도록 설정 (즉, 3번의 재시도가 필요함)
  if (count < 4) {
    throw new Error("서버가 응답하지 않습니다.");
  }
  return "✅ 최종 성공 데이터";
};

// 실행 코드 예시
// 첫 번째 시도 실패 -> 1초 대기 -> 두 번째 시도 실패 -> 2초 대기 -> 세 번째 시도 실패 -> 4초 대기 -> 네 번째 시도 성공!
retry(mockApi, 5, 1000)
  .then((res) => console.log("결과:", res))
  .catch((err) => console.error("최종 에러:", err.message));
```

### 문제 의도

### 1. 네트워크 회복탄력성 (Resilience)

실제 서비스에서는 서버가 잠시 점검 중이거나, 네트워크가 불안정해서 0.1초 정도 통신이 끊기는 일이 빈번합니다.

- **의도**: "한 번 실패했다고 바로 에러를 내뱉지 말고, 잠시 기다렸다가 다시 시도하면 성공하지 않을까?"라는 철학을 코드로 구현하는 능력을 보는 것입니다.
- **비유**: 전화를 걸었는데 상대방이 통화 중일 때, 끊자마자 다시 거는 게 아니라 1분 뒤에 다시 거는 것과 같습니다.

### 2. 지수 백오프 (Exponential Backoff)의 효율성

왜 재시도 간격을 1초, 2초, 4초... 이렇게 늘렸을까요?

- **의도**: 서버에 가해지는 부담을 줄이기 위함입니다. 서버가 과부하로 죽어가는 중인데 모든 클라이언트가 1초마다 계속 재시도(DDoS 공격이나 다름없음)를 하면 서버는 영원히 살아나지 못합니다.
- 재시도 간격을 늘려줌으로써 서버가 회복할 **'숨구멍'**을 만들어주는 전략을 이해했는지가 핵심입니다.

### 3. 비동기 흐름의 제어 (Control Flow)

자바스크립트의 가장 어려운 점은 코드가 실행 순서대로 흐르지 않는다는 것입니다.

- **의도**: `setTimeout` 같은 비동기 함수를 `Promise`로 감싸고(`sleep`), 이를 `await`와 결합하여 **비동기 작업을 동기 코드처럼(순차적으로) 제어**할 수 있는지를 묻는 것입니다.
- 파이썬의 `time.sleep()`은 그 자리에서 실행을 멈추지만, 자바스크립트는 멈추지 않기 때문에 이 "멈춤"을 직접 구현할 줄 아는 것이 자바스크립트 중급자로 가는 관문입니다.

### 문제 풀이

```tsx
/**
 * Day 1: Exponential Backoff Retry Logic
 */

// 1. 특정 시간만큼 대기하는 sleep 함수를 먼저 구현하세요.
const sleep = (ms: number): Promise<void> => {
  // TODO: Promise와 setTimeout을 사용하여 구현하세요.
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve();
    }, ms);
  });
};

// 2. 메인 retry 함수를 구현하세요.
async function retry<T>(
  fn: () => Promise<T>,
  retries: number,
  delay: number,
): Promise<T> {
  // TODO: 루프를 사용하여 재시도 로직을 구현하세요.
  // 에러 발생 시 delay를 2배로 늘리며 sleep을 호출해야 합니다.
  let currentDelay = delay;
  let lastError: any;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i === retries - 1) {
        break;
      } else {
        await sleep(currentDelay);
      }
    }
    currentDelay *= 2;
  }
  throw lastError;
}

// 🧪 테스트 케이스 (수정하지 마세요)
let count = 0;
const mockApi = async () => {
  count++;
  console.log(`API 호출 시도... (${count})`);

  // 4번째 호출에서 성공하도록 설정 (즉, 3번의 재시도가 필요함)
  if (count < 4) {
    throw new Error("서버가 응답하지 않습니다.");
  }
  return "✅ 최종 성공 데이터";
};

// 실행 코드 예시
// 첫 번째 시도 실패 -> 1초 대기 -> 두 번째 시도 실패 -> 2초 대기 -> 세 번째 시도 실패 -> 4초 대기 -> 네 번째 시도 성공!
retry(mockApi, 5, 1000)
  .then((res) => console.log("결과:", res))
  .catch((err) => console.error("최종 에러:", err.message));
```

- setTimeout 함수 사용
  - 비동기 함수
    setTimeout 을 사용하면 해당 시간 만큼 비동기적으로 처리됨
    → 직렬적으로 처리되는 것이 아님
  - 따라서 추적 가능한 객체를 만들어줘야함. → new Promise
  - 또한 끝이 났다는 결과 : resolve 로 비동기 함수가 종료 됐을 때, 결과를 받아옴
- resolve 함수
  - `Promise` 함수와 맞춰 사용한다. ⇒ 비동기 함수가 성공적으로 수행한다면 `Promise` 형태로 출력된다.
  - 만약 실패한다면, `Error` 를 반환한다. 이를 `catch` 부분에서 잡고 실행한다.
- `throw`
  - 함수를 실패한 경우 throw 를 이용하여 실패를 알린다.
  - 이후에 retry 함수를 사용하는 경우
    - return : 성공 ⇒ `.then((res) => console.log("결과:", res))` 으로 이동
    - throw : 실패 ⇒ `.catch((err) => console.error("최종 에러:", err.message));` 로 이동
