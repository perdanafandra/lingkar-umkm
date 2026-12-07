import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      name,
      slug,
      businessType,
      themeColor,
      stampsTarget,
      rewardName,
      wifiSsid,
      wifiPassword,
      staffPin,
      ownerPin,
      sampleItems,
    } = body;

    const cleanSlug = String(slug || "")
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    if (!name || !cleanSlug) {
      return NextResponse.json({ error: "Nama usaha dan slug URL wajib diisi." }, { status: 400 });
    }

    const exists = await prisma.tenant.findUnique({ where: { slug: cleanSlug } });
    if (exists) {
      return NextResponse.json(
        { error: "URL toko tersebut sudah dipakai, silakan pilih nama lain." },
        { status: 400 }
      );
    }

    const tenant = await prisma.$transaction(async (tx) => {
      const createdTenant = await tx.tenant.create({
        data: {
          name: String(name).trim(),
          slug: cleanSlug,
          businessType: businessType || "FNB",
          themeColor: themeColor || "#EA580C",
          stampsTarget: Number(stampsTarget) || 8,
          rewardName: rewardName || "Gratis 1 Produk Pilihan",
          wifiSsid: wifiSsid || null,
          wifiPassword: wifiPassword || null,
          ownerPin: ownerPin || "999999",
          staffs: {
            create: { name: "Kasir Utama", pin: staffPin || "112233" },
          },
        },
      });

      const defaultCat = await tx.menuCategory.create({
        data: {
          tenantId: createdTenant.id,
          name: "Menu & Layanan Unggulan",
          sortOrder: 1,
        },
      });

      if (Array.isArray(sampleItems)) {
        const validItems = sampleItems.filter((i: { name?: string }) => i.name?.trim());
        if (validItems.length > 0) {
          await tx.menuItem.createMany({
            data: validItems.map((i: { name: string; price?: number }) => ({
              tenantId: createdTenant.id,
              categoryId: defaultCat.id,
              name: i.name.trim(),
              price: Number(i.price) || 20000,
              tags: ["Best Seller"],
            })),
          });
        }
      }

      return createdTenant;
    });

    return NextResponse.json({ slug: tenant.slug });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gagal membuat akun UMKM." }, { status: 500 });
  }
}
