import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getLoyaltyCookieName } from "@/lib/security";
import CustomerHubClient from "./CustomerHubClient";

export default async function CustomerHubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const tenant = await prisma.tenant.findUnique({
    where: { slug },
    include: {
      categories: {
        orderBy: { sortOrder: "asc" },
        include: { items: true },
      },
    },
  });

  if (!tenant) notFound();

  const cookieStore = await cookies();
  const cardId = cookieStore.get(getLoyaltyCookieName(slug))?.value;

  let initialCard = null;
  if (cardId) {
    const found = await prisma.loyaltyCard.findUnique({
      where: { id: cardId },
      include: { customer: true },
    });
    if (found && found.tenantId === tenant.id) {
      initialCard = {
        id: found.id,
        customerName: found.customer.name,
        whatsapp: found.customer.whatsapp,
        qrToken: found.qrToken,
        manualCode: found.manualCode,
        currentStamps: found.currentStamps,
        totalRedeemed: found.totalRedeemed,
      };
    }
  }

  return (
    <CustomerHubClient
      tenant={{
        slug: tenant.slug,
        name: tenant.name,
        tagline: tenant.tagline,
        businessType: tenant.businessType,
        themeColor: tenant.themeColor,
        wifiSsid: tenant.wifiSsid,
        wifiPassword: tenant.wifiPassword,
        instagramHandle: tenant.instagramHandle,
        stampsTarget: tenant.stampsTarget,
        rewardName: tenant.rewardName,
        planTier: tenant.planTier,
      }}
      categories={tenant.categories}
      initialCard={initialCard}
    />
  );
}
