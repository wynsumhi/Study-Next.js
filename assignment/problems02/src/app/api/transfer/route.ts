import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json();

  // 테스트로 20% 확률로 실패 응답을 반환하도록 설정
  if (Math.random() < 0.2) {
    return NextResponse.json(
      { message: "송금에 실패했습니다. 다시 시도해주세요." },
      { status: 500 },
    );
  }

  return NextResponse.json({ message: "송금이 완료되었습니다." });
}
