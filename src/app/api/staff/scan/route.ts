import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { slug, pin, codeOrToken, action, delta = 1, receiptNote } = await req.json();

    const tenant = await prisma.tenant.findUnique({ where: { slug } });
    if (!tenant) return NextResponse.json({ error: "ID Toko tidak ditemukan." }, { status: 404 });

    const staff = await prisma.staff.findUnique({
      where: { tenantId_pin: { tenantId: tenant.id, pin: String(pin) } },
    });
    if (!staff || !staff.isActive) {
      return NextResponse.json({ error: "PIN Kasir salah atau sudah dinonaktifkan." }, { status: 401 });
    }

    if (action === "VERIFY_PIN") {
      return NextResponse.json({
        staffName: staff.name,
        tenantName: tenant.name,
        stampsTarget: tenant.stampsTarget,
      });
    }

    const cleanInput = String(codeOrToken || "").trim();
    const card = await prisma.loyaltyCard.findFirst({
      where: {
        tenantId: tenant.id,
        OR: [{ qrToken: cleanInput }, { manualCode: cleanInput.toUpperCase() }],
      },
      include: { customer: true },
    });

    if (!card) {
      return NextResponse.json({ error: "Kartu member tidak valid untuk toko ini." }, { status: 404 });
    }

    const minutesSinceLast = card.lastStampedAt
      ? Math.floor((Date.now() - card.lastStampedAt.getTime()) / 60000)
      : null;
    const isCooldownWarning = minutesSinceLast !== null && minutesSinceLast < tenant.cooldownMinutes;

    if (action === "LOOKUP") {
      return NextResponse.json({
        card: {
          id: card.id,
          customerName: card.customer.name,
          currentStamps: card.currentStamps,
          stampsTarget: tenant.stampsTarget,
          rewardName: tenant.rewardName,
          minutesSinceLast,
          isCooldownWarning,
        },
      });
    }

    if (action === "ADD_STAMP") {
      const updated = await prisma.$transaction(async (tx) => {
        const c = await tx.loyaltyCard.update({
          where: { id: card.id },
          data: {
            currentStamps: { increment: Number(delta) },
            lastStampedAt: new Date(),
          },
        });
        await tx.stampTransaction.create({
          data: {
            loyaltyCardId: card.id,
            staffId: staff.id,
            delta: Number(delta),
            receiptNote: receiptNote || null,
          },
        });
        return c;
      });
      return NextResponse.json({ success: true, currentStamps: updated.currentStamps, staffName: staff.name });
    }

    if (action === "REDEEM") {
      if (card.currentStamps < tenant.stampsTarget) {
        return NextResponse.json({ error: "Jumlah stamp belum mencukupi untuk klaim hadiah." }, { status: 400 });
      }
      const updated = await prisma.$transaction(async (tx) => {
        const c = await tx.loyaltyCard.update({
          where: { id: card.id },
          data: {
            currentStamps: { decrement: tenant.stampsTarget },
            totalRedeemed: { increment: 1 },
          },
        });
        await tx.stampTransaction.create({
          data: {
            loyaltyCardId: card.id,
            staffId: staff.id,
            delta: -tenant.stampsTarget,
            receiptNote: `Klaim: ${tenant.rewardName}`,
          },
        });
        return c;
      });
      return NextResponse.json({ success: true, currentStamps: updated.currentStamps, staffName: staff.name });
    }

    return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Terjadi kesalahan server kasir." }, { status: 500 });
  }
}
