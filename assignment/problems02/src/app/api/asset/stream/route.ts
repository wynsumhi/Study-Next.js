export async function GET() {
  const stream = new ReadableStream({
    start(controller) {
      const interval = setInterval(() => {
        try {
          const transaction = {
            id: crypto.randomUUID(),
            accountId: Math.random() > 0.5 ? "1" : "2",
            type: Math.random() > 0.5 ? "DEPOSIT" : "WITHDRAW",
            amount: Math.floor(Math.random() * 100000) + 100,
            description: ["편의점", "카페", "이자", "급여"][
              Math.floor(Math.random() * 4)
            ],
            createdAt: new Date(),
          };

          controller.enqueue(`data: ${JSON.stringify(transaction)}\n\n`);
        } catch {
          // 연결 끊기면 인터벌 제거
          clearInterval(interval);
        }
      }, 3000);

      return () => clearInterval(interval);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
