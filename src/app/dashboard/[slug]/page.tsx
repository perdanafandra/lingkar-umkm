import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function OwnerDashboardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const tenant = await prisma.tenant.findUnique({
    where: { slug },
    include: {
      items: { orderBy: { name: "asc" } },
      loyaltyCards: { include: { customer: true } },
      feedbacks: {
        where: { deliverAt: { lte: new Date() } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!tenant) notFound();

  const recentLogs = await prisma.stampTransaction.findMany({
    where: { loyaltyCard: { tenantId: tenant.id } },
    include: { staff: true, loyaltyCard: { include: { customer: true } } },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  async function toggleStock(formData: FormData) {
    "use server";
    const itemId = String(formData.get("itemId"));
    const current = formData.get("isAvailable") === "true";
    await prisma.menuItem.update({
      where: { id: itemId },
      data: { isAvailable: !current },
    });
    revalidatePath(`/dashboard/${slug}`);
    revalidatePath(`/m/${slug}`);
  }

  async function addMenuItem(formData: FormData) {
  "use server";
  const name = String(formData.get("name") || "").trim();
  const categoryName = String(formData.get("category") || "Menu Unggulan").trim();
  const price = Math.max(0, Number(formData.get("price")) || 0);
  const description = String(formData.get("description") || "").trim();

  if (!name || !tenant) return;

  let category = await prisma.menuCategory.findFirst({
    where: { tenantId: tenant.id, name: categoryName },
  });

  if (!category) {
    category = await prisma.menuCategory.create({
      data: { tenantId: tenant.id, name: categoryName },
    });
  }

  await prisma.menuItem.create({
    data: {
      tenantId: tenant.id,
      categoryId: category.id,
      name,
      price,
      description: description || null,
      tags: ["Best Seller"],
      isAvailable: true,
    },
  });

  revalidatePath(`/dashboard/${slug}`);
  revalidatePath(`/m/${slug}`);
}

  return (
    <div className="min-h-screen bg-neutral-50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-6 shadow-sm">
          <div>
            <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800">
              Paket {tenant.planTier}
            </span>
            <h1 className="text-2xl font-black mt-1">{tenant.name} — Owner Dashboard</h1>
          </div>
          <div className="flex gap-2 text-sm font-bold">
            <Link
              href={`/m/${tenant.slug}`}
              target="_blank"
              className="rounded-xl bg-neutral-900 px-4 py-2.5 text-white"
            >
              Buka Micro-Hub Pelanggan ↗
            </Link>
            <Link href="/staff" target="_blank" className="rounded-xl border px-4 py-2.5">
              Scanner Kasir ↗
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="text-xs text-neutral-500">Total Member Terdaftar</div>
            <div className="text-3xl font-black">{tenant.loyaltyCards.length}</div>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="text-xs text-neutral-500">Produk Katalog</div>
            <div className="text-3xl font-black">{tenant.items.length}</div>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="text-xs text-neutral-500">Saran Masuk (Terkirim)</div>
            <div className="text-3xl font-black">{tenant.feedbacks.length}</div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white p-6 shadow-sm space-y-3">
            <h2 className="font-extrabold text-lg">Kontrol Cepat Stok Katalog</h2>
            <div className="divide-y">
              {tenant.items.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm">{item.name}</div>
                    <div className="text-xs text-neutral-500">
                      Rp {item.price.toLocaleString("id-ID")}
                    </div>
                  </div>
                  <form action={toggleStock}>
                    <input type="hidden" name="itemId" value={item.id} />
                    <input type="hidden" name="isAvailable" value={String(item.isAvailable)} />
                    <button
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                        item.isAvailable
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {item.isAvailable ? "Tersedia (Klik jika Habis)" : "Habis (Klik Aktifkan)"}
                    </button>
                  </form>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm space-y-3">
            <h2 className="font-extrabold text-lg">Log Audit Stamp Kasir</h2>
            <div className="divide-y text-sm">
              {recentLogs.length === 0 && (
                <p className="text-xs text-neutral-400">Belum ada aktivitas scan kasir.</p>
              )}
              {recentLogs.map((log) => (
                <div key={log.id} className="py-2.5 flex justify-between">
                  <div>
                    <span className="font-bold">{log.loyaltyCard.customer.name}</span>{" "}
                    <span
                      className={
                        log.delta > 0
                          ? "text-emerald-600 font-bold"
                          : "text-orange-600 font-bold"
                      }
                    >
                      ({log.delta > 0 ? `+${log.delta}` : log.delta} Stamp)
                    </span>
                    <div className="text-xs text-neutral-400">
                      Oleh {log.staff.name} {log.receiptNote ? `• Nota: ${log.receiptNote}` : ""}
                    </div>
                  </div>
                  <span className="text-xs text-neutral-400">
                    {new Date(log.createdAt).toLocaleTimeString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm space-y-3">
          <h2 className="font-extrabold text-lg">
            Inbox Saran Anonim (Sudah Melewati Waktu Tunda)
          </h2>
          {tenant.feedbacks.length === 0 ? (
            <p className="text-xs text-neutral-400">
              Belum ada pesan yang jatuh tempo tampil (pesan baru ditahan 45–120 menit demi privasi
              pelanggan).
            </p>
          ) : (
            <div className="grid gap-3">
              {tenant.feedbacks.map((fb) => (
                <div key={fb.id} className="rounded-2xl bg-neutral-50 p-4 space-y-1">
                  <span className="rounded bg-neutral-200 px-2 py-0.5 text-[11px] font-bold">
                    {fb.category}
                  </span>
                  <p className="text-sm pt-1">{fb.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
