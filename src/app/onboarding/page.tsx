"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function OnboardingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    businessType: "FNB",
    themeColor: "#EA580C",
    stampsTarget: 8,
    rewardName: "Gratis 1 Menu Pilihan",
    wifiSsid: "",
    wifiPassword: "",
    staffPin: "112233",
    ownerPin: "999999",
    item1Name: "",
    item1Price: "25000",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        sampleItems: form.item1Name
          ? [{ name: form.item1Name, price: Number(form.item1Price) }]
          : [],
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) router.push(`/dashboard/${data.slug}`);
    else alert(data.error);
  };

  return (
    <div className="min-h-screen bg-neutral-100 py-10 px-4 flex justify-center">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-3xl bg-white p-6 shadow space-y-4"
      >
        <h1 className="text-2xl font-black">Buka Micro-Hub UMKM Baru</h1>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold">Nama Usaha</label>
            <input
              required
              placeholder="Kopi Kita"
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                  slug: e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, ""),
                })
              }
              className="w-full rounded-xl border p-2.5 text-sm mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-bold">Slug URL (`/m/...`)</label>
            <input
              required
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="w-full rounded-xl border p-2.5 text-sm mt-1 font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold">Jenis Usaha</label>
            <select
              value={form.businessType}
              onChange={(e) => setForm({ ...form, businessType: e.target.value })}
              className="w-full rounded-xl border p-2.5 text-sm mt-1"
            >
              <option value="FNB">Kafe & Kuliner</option>
              <option value="BARBERSHOP">Barbershop & Salon</option>
              <option value="LAUNDRY">Laundry & Jasa</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold">Warna Brand</label>
            <input
              type="color"
              value={form.themeColor}
              onChange={(e) => setForm({ ...form, themeColor: e.target.value })}
              className="w-full h-10 rounded-xl border p-1 mt-1 cursor-pointer"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-bold">Target Stamp</label>
            <input
              type="number"
              min={2}
              max={20}
              value={form.stampsTarget}
              onChange={(e) => setForm({ ...form, stampsTarget: Number(e.target.value) })}
              className="w-full rounded-xl border p-2.5 text-sm mt-1"
            />
          </div>
          <div className="col-span-2">
            <label className="text-xs font-bold">Hadiah Gratis</label>
            <input
              required
              value={form.rewardName}
              onChange={(e) => setForm({ ...form, rewardName: e.target.value })}
              className="w-full rounded-xl border p-2.5 text-sm mt-1"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <input
            placeholder="Nama Wi-Fi (Opsional)"
            value={form.wifiSsid}
            onChange={(e) => setForm({ ...form, wifiSsid: e.target.value })}
            className="rounded-xl border p-2.5 text-sm"
          />
          <input
            placeholder="Password Wi-Fi"
            value={form.wifiPassword}
            onChange={(e) => setForm({ ...form, wifiPassword: e.target.value })}
            className="rounded-xl border p-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 border-t pt-3">
          <input
            placeholder="Contoh Produk 1 (Misal: Kopi Susu)"
            value={form.item1Name}
            onChange={(e) => setForm({ ...form, item1Name: e.target.value })}
            className="rounded-xl border p-2.5 text-sm"
          />
          <input
            type="number"
            placeholder="Harga (Rp)"
            value={form.item1Price}
            onChange={(e) => setForm({ ...form, item1Price: e.target.value })}
            className="rounded-xl border p-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 border-t pt-3">
          <div>
            <label className="text-xs font-bold">PIN Kasir (6-Digit)</label>
            <input
              required
              maxLength={6}
              value={form.staffPin}
              onChange={(e) => setForm({ ...form, staffPin: e.target.value })}
              className="w-full rounded-xl border p-2.5 text-sm font-mono mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-bold">PIN Owner Dashboard</label>
            <input
              required
              maxLength={6}
              value={form.ownerPin}
              onChange={(e) => setForm({ ...form, ownerPin: e.target.value })}
              className="w-full rounded-xl border p-2.5 text-sm font-mono mt-1"
            />
          </div>
        </div>

        <button
          disabled={loading}
          className="w-full rounded-2xl bg-neutral-900 py-3.5 font-bold text-white"
        >
          {loading ? "Menyiapkan Toko..." : "Aktifkan Halaman UMKM Sekarang →"}
        </button>
      </form>
    </div>
  );
}
