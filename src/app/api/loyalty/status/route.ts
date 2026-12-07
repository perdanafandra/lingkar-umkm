import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getLoyaltyCookieName } from "@/lib/security";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  if (!slug) return NextResponse.json({ card: null });

  const cookieStore = await cookies();
  const cardId = cookieStore.get(getLoyaltyCookieName(slug))?.value;
  if (!cardId) return NextResponse.json({ card: null });

  const card = await prisma.loyaltyCard.findUnique({
    where: { id: cardId },
    include: { customer: true },
  });

  if (!card) return NextResponse.json({ card: null });

  return NextResponse.json({
    card: {
      id: card.id,
      customerName: card.customer.name,
      whatsapp: card.customer.whatsapp,
      qrToken: card.qrToken,
      manualCode: card.manualCode,
      currentStamps: card.currentStamps,
      totalRedeemed: card.totalRedeemed,
    },
  });
}
