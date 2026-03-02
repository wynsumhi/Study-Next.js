import { NextResponse } from "next/server";

export async function GET() {
  // 실제 서비스라면 DB나 외부 API에서 가져오겠지만, 여기서는 목(mock) 데이터를 반환합니다.
  // Account 타입: { id: string, bankName: string, balance: number }
  // 주의: 과제 스펙에 맞게 bankName 필드명을 정확히 사용해야 타입 오류가 안 납니다.
  return NextResponse.json([
    { id: "1", bankName: "토스뱅크", balance: 5000000 },
    { id: "2", bankName: "KB국민", balance: 10240500 },
  ]);
}
