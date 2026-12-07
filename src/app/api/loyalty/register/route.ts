import crypto from "crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { createSignedQrToken, generateManualCode, getLoyaltyCookieName } from "@/lib/security";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { slug, name, whatsapp, birthDay, birthMonth, marketingOpt } = body;

    if (!slug || !name || !whatsapp) {
      return NextResponse.json({ error: "Nama dan nomor WhatsApp wajib diisi." }, { status: 400 });
    }

    const cleanWa = String(whatsapp).replace(/\D/g, "").replace(/^0/, "62");
    const tenant = await prisma.tenant.findUnique({ where: { slug } });
    if (!tenant) return NextResponse.json({ error: "Toko tidak ditemukan." }, { status: 404 });

    const customer = await prisma.customer.upsert({
      where: { whatsapp: cleanWa },
      update: {
        name: String(name).trim(),
        ...(birthDay ? { birthDay: Number(birthDay) } : {}),
        ...(birthMonth ? { birthMonth: Number(birthMonth) } : {}),
      },
      create: {
        whatsapp: cleanWa,
        name: String(name).trim(),
        birthDay: birthDay ? Number(birthDay) : null,
        birthMonth: birthMonth ? Number(birthMonth) : null,
      },
    });

    let card = await prisma.loyaltyCard.findUnique({
      where: { tenantId_customerId: { tenantId: tenant.id, customerId: customer.id } },
      include: { customer: true },
    });

    if (!card) {
      const seedId = crypto.randomUUID();
      card = await prisma.loyaltyCard.create({
        data: {
          tenantId: tenant.id,
          customerId: customer.id,
          qrToken: createSignedQrToken(seedId, tenant.id),
          manualCode: generateManualCode(),
          marketingOpt: Boolean(marketingOpt),
        },
        include: { customer: true },
      });
    }

    const cookieStore = await cookies();
    cookieStore.set(getLoyaltyCookieName(slug), card.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
    });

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
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gagal memproses kartu member." }, { status: 500 });
  }
}
