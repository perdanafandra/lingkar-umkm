import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { slug, category, message } = await req.json();
    if (!slug || !message?.trim()) {
      return NextResponse.json({ error: "Pesan tidak boleh kosong." }, { status: 400 });
    }

    const tenant = await prisma.tenant.findUnique({ where: { slug } });
    if (!tenant) return NextResponse.json({ error: "Toko tidak ditemukan." }, { status: 404 });

    const randomDelayMinutes = Math.floor(Math.random() * (120 - 45 + 1)) + 45;
    const deliverAt = new Date(Date.now() + randomDelayMinutes * 60 * 1000);

    await prisma.anonymousFeedback.create({
      data: {
        tenantId: tenant.id,
        category: category || "Umum",
        message: String(message).trim(),
        deliverAt,
      },
    });

    return NextResponse.json({ success: true, delayMinutes: randomDelayMinutes });
  } catch {
    return NextResponse.json({ error: "Gagal mengirim masukan." }, { status: 500 });
  }
}
