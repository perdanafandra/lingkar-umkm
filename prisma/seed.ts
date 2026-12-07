import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.tenant.findUnique({ where: { slug: "kopi-senja" } });
  if (existing) {
    console.log("Tenant demo 'kopi-senja' sudah tersedia.");
    return;
  }

  const tenant = await prisma.tenant.create({
    data: {
      slug: "kopi-senja",
      name: "Kopi Senja",
      tagline: "Seduhan hangat untuk ide besar hari ini",
      businessType: "FNB",
      themeColor: "#EA580C",
      wifiSsid: "KopiSenja_5G",
      wifiPassword: "ngopidulubiarfokus",
      instagramHandle: "kopisenja.id",
      stampsTarget: 8,
      rewardName: "Gratis 1 Es Kopi Susu Senja",
      cooldownMinutes: 5,
      ownerPin: "999999",
      planTier: "FREE",
      staffs: {
        create: [
          { name: "Kasir Budi", pin: "112233" },
          { name: "Barista Siti", pin: "445566" },
        ],
      },
    },
  });

  const catKopi = await prisma.menuCategory.create({
    data: { tenantId: tenant.id, name: "Signature Coffee", sortOrder: 1 },
  });
  const catSnack = await prisma.menuCategory.create({
    data: { tenantId: tenant.id, name: "Pastry & Camilan", sortOrder: 2 },
  });

  await prisma.menuItem.createMany({
    data: [
      {
        tenantId: tenant.id,
        categoryId: catKopi.id,
        name: "Es Kopi Susu Senja",
        description: "Espresso house blend dengan gula aren organik dan susu creamy.",
        price: 24000,
        tags: ["Best Seller", "Dairy"],
      },
      {
        tenantId: tenant.id,
        categoryId: catKopi.id,
        name: "Oat Latte Caramel",
        description: "Ramah lambung menggunakan susu gandum pilihan tanpa susu sapi.",
        price: 32000,
        tags: ["Non-Dairy", "Vegan"],
      },
      {
        tenantId: tenant.id,
        categoryId: catSnack.id,
        name: "Almond Croissant",
        description: "Dipanggang segar setiap pagi dengan krim kacang almond.",
        price: 28000,
        tags: ["Gluten", "Nuts", "Eggs"],
      },
    ],
  });

  console.log("Seed selesai! Buka /m/kopi-senja | PIN Kasir: 112233 | PIN Owner: 999999");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
