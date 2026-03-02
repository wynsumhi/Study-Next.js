import { useEffect, useRef } from "react";
import { useAssetStore } from "@/store/assetStore";
import { Transaction } from "@/types";

export function useAssetStream() {
  const addTransaction = useAssetStore((state) => state.addTransaction);
  const retryCount = useRef(0);

  useEffect(() => {
    let eventSource: EventSource;

    function connect() {
      eventSource = new EventSource("/api/asset/stream");

      eventSource.onmessage = (event) => {
        const transaction: Transaction = JSON.parse(event.data);
        retryCount.current = 0; // 연결 성공 시 재시도 횟수 초기화
        addTransaction(transaction);
      };

      eventSource.onerror = () => {
        eventSource.close();

        const delay = Math.min(1000 * 2 ** retryCount.current, 30000);
        retryCount.current++;

        setTimeout(connect, delay);
      };
    }

    connect();

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, []);
}
