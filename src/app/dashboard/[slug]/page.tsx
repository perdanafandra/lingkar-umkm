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
      categories: { orderBy: { sortOrder: "asc" } },
      items: {
        orderBy: { name: "asc" },
        include: { category: true },
      },
      loyaltyCards: { include: { customer: true } },
      feedbacks: {
        where: { deliverAt: { lte: new Date() } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!tenant) notFound();

  const currentTenant = tenant;

  const recentLogs = await prisma.stampTransaction.findMany({
    where: { loyaltyCard: { tenantId: currentTenant.id } },
    include: { staff: true, loyaltyCard: { include: { customer: true } } },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  async function addMenuItem(formData: FormData) {
    "use server";
    const name = String(formData.get("name") || "").trim();
    const categoryName = String(formData.get("category") || "Menu Unggulan").trim();
    const price = Math.max(0, Number(formData.get("price")) || 0);
    const description = String(formData.get("description") || "").trim();
    const rawTags = String(formData.get("tags") || "");

    if (!name) return;

    let category = await prisma.menuCategory.findFirst({
      where: { tenantId: currentTenant.id, name: categoryName },
    });

    if (!category) {
      const nextOrder = currentTenant.categories.length + 1;
      category = await prisma.menuCategory.create({
        data: {
          tenantId: currentTenant.id,
          name: categoryName,
          sortOrder: nextOrder,
        },
      });
    }

    const tags = rawTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    await prisma.menuItem.create({
      data: {
        tenantId: currentTenant.id,
        categoryId: category.id,
        name,
        price,
        description: description || null,
        tags,
        isAvailable: true,
      },
    });

    revalidatePath(`/dashboard/${slug}`);
    revalidatePath(`/m/${slug}`);
  }

  async function toggleStock(formData: FormData) {
    "use server";
    const itemId = String(formData.get("itemId") || "");
    const current = formData.get("isAvailable") === "true";
    if (!itemId) return;

    await prisma.menuItem.update({
      where: { id: itemId },
      data: { isAvailable: !current },
    });
    revalidatePath(`/dashboard/${slug}`);
    revalidatePath(`/m/${slug}`);
  }

  return (
    <div className="min-h-screen bg-neutral-50 p-4 sm:p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header Dashboard */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-6 shadow-sm">
          <div>
            <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800">
              Paket {currentTenant.planTier}
            </span>
            <h1 className="text-2xl font-black mt-1">
              {currentTenant.name} — Owner Dashboard
            </h1>
          </div>
          <div className="flex flex-wrap gap-2 text-sm font-bold">
            <Link
              href={`/m/${currentTenant.slug}`}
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

        {/* Statistik Ringkas */}
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="text-xs text-neutral-500">Total Member Terdaftar</div>
            <div className="text-3xl font-black">{currentTenant.loyaltyCards.length}</div>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="text-xs text-neutral-500">Produk Katalog</div>
            <div className="text-3xl font-black">{currentTenant.items.length}</div>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="text-xs text-neutral-500">Saran Masuk (Terkirim)</div>
            <div className="text-3xl font-black">{currentTenant.feedbacks.length}</div>
          </div>
        </div>

        {/* Katalog: Tambah Menu Baru + Kontrol Stok */}
        <div className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 rounded-3xl bg-white p-6 shadow-sm space-y-4">
            <div>
              <h2 className="font-extrabold text-lg">Tambah Menu / Layanan Baru</h2>
              <p className="text-xs text-neutral-500">
                Item yang ditambahkan langsung tampil di halaman katalog pelanggan.
              </p>
            </div>

            <form action={addMenuItem} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Nama Menu / Layanan *</label>
                <input
                  name="name"
                  required
                  placeholder="Contoh: Matcha Latte"
                  className="w-full rounded-xl border p-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold block mb-1">Kategori *</label>
                  <input
                    name="category"
                    list="tenant-categories"
                    required
                    defaultValue={currentTenant.categories[0]?.name || "Menu Unggulan"}
                    placeholder="Signature Coffee"
                    className="w-full rounded-xl border p-2.5 text-sm"
                  />
                  <datalist id="tenant-categories">
                    {currentTenant.categories.map((cat) => (
                      <option key={cat.id} value={cat.name} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="font-bold block mb-1">Harga (Rp) *</label>
                  <input
                    name="price"
                    type="number"
                    min={0}
                    step={500}
                    required
                    placeholder="25000"
                    className="w-full rounded-xl border p-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Deskripsi Singkat</label>
                <textarea
                  name="description"
                  rows={2}
                  placeholder="Komposisi, porsi, atau catatan menu..."
                  className="w-full rounded-xl border p-2.5 text-sm"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Label / Alergen (Pisahkan Koma)</label>
                <input
                  name="tags"
                  placeholder="Best Seller, Non-Dairy, Vegan"
                  className="w-full rounded-xl border p-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-2xl py-3 font-extrabold text-sm text-white shadow"
                style={{ backgroundColor: currentTenant.themeColor }}
              >
                + Simpan ke Katalog
              </button>
            </form>
          </div>

          <div className="lg:col-span-3 rounded-3xl bg-white p-6 shadow-sm space-y-3">
            <h2 className="font-extrabold text-lg">Daftar Katalog & Kontrol Stok Cepat</h2>
            <div className="divide-y">
              {currentTenant.items.length === 0 && (
                <p className="py-6 text-xs text-neutral-400">
                  Belum ada menu. Silakan tambahkan menu pertama lewat formulir di samping.
                </p>
              )}
              {currentTenant.items.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="rounded bg-neutral-100 px-2 py-0.5 text-[10px] font-bold text-neutral-600">
                        {item.category.name}
                      </span>
                      <span className="font-bold text-sm">{item.name}</span>
                    </div>
                    <div className="text-xs text-neutral-500">
                      Rp {item.price.toLocaleString("id-ID")}
                      {item.description ? ` • ${item.description}` : ""}
                    </div>
                    {item.tags.length > 0 && (
                      <div className="flex gap-1 flex-wrap pt-0.5">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <form action={toggleStock} className="shrink-0">
                    <input type="hidden" name="itemId" value={item.id} />
                    <input
                      type="hidden"
                      name="isAvailable"
                      value={String(item.isAvailable)}
                    />
                    <button
                      type="submit"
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
        </div>

        {/* Audit Log Aktivitas Kasir */}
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

        {/* Inbox Kotak Saran Anonim */}
        <div className="rounded-3xl bg-white p-6 shadow-sm space-y-3">
          <h2 className="font-extrabold text-lg">
            Inbox Saran Anonim (Sudah Melewati Waktu Tunda)
          </h2>
          {currentTenant.feedbacks.length === 0 ? (
            <p className="text-xs text-neutral-400">
              Belum ada pesan yang jatuh tempo tampil (pesan baru ditahan 45–120 menit demi privasi
              pelanggan).
            </p>
          ) : (
            <div className="grid gap-3">
              {currentTenant.feedbacks.map((fb) => (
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
```[cite: 2, 23]

---
