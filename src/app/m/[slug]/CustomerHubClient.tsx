"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  Utensils,
  Wifi,
  Grid3X3,
  MessageSquareHeart,
  QrCode,
  Sparkles,
  Check,
  Copy,
  X,
  Search,
} from "lucide-react";
import MiniSudoku from "@/components/MiniSudoku";

type CardData = {
  id: string;
  customerName: string;
  whatsapp: string;
  qrToken: string;
  manualCode: string;
  currentStamps: number;
  totalRedeemed: number;
};

type Category = {
  id: string;
  name: string;
  items: {
    id: string;
    name: string;
    description: string | null;
    price: number;
    tags: string[];
    isAvailable: boolean;
  }[];
};

export default function CustomerHubClient({
  tenant,
  categories,
  initialCard,
}: {
  tenant: {
    slug: string;
    name: string;
    tagline: string | null;
    businessType: string;
    themeColor: string;
    wifiSsid: string | null;
    wifiPassword: string | null;
    instagramHandle: string | null;
    stampsTarget: number;
    rewardName: string;
    planTier: string;
  };
  categories: Category[];
  initialCard: CardData | null;
}) {
  const [card, setCard] = useState<CardData | null>(initialCard);
  const [activeSheet, setActiveSheet] = useState<
    "register" | "qr" | "menu" | "wifi" | "sudoku" | "feedback" | null
  >(null);
  const [copiedWifi, setCopiedWifi] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("ALL");

  const [regForm, setRegForm] = useState({
    name: "",
    whatsapp: "",
    birthDay: "",
    birthMonth: "",
    marketingOpt: true,
  });
  const [fbForm, setFbForm] = useState({ category: "Rasa & Kualitas", message: "" });
  const [fbSent, setFbSent] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeSheet !== "qr" || !card) return;
    const timer = setInterval(async () => {
      const res = await fetch(`/api/loyalty/status?slug=${tenant.slug}`);
      const data = await res.json();
      if (data.card) setCard(data.card);
    }, 4000);
    return () => clearInterval(timer);
  }, [activeSheet, card, tenant.slug]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/loyalty/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: tenant.slug, ...regForm }),
    });
    const data = await res.json();
    setLoading(false);
    if (data.card) {
      setCard(data.card);
      setActiveSheet("qr");
    } else {
      alert(data.error || "Gagal mendaftar");
    }
  };

  const handleSendFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: tenant.slug, ...fbForm }),
    });
    const data = await res.json();
    setLoading(false);
    if (data.success) {
      setFbSent(data.delayMinutes);
      setFbForm({ category: "Rasa & Kualitas", message: "" });
    }
  };

  const isRewardReady = card && card.currentStamps >= tenant.stampsTarget;
  const catalogLabel =
    tenant.businessType === "FNB" ? "Lihat Menu & Harga" : "Daftar Layanan & Harga";
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <div
      className="min-h-screen flex flex-col items-center px-4 py-8"
      style={{ backgroundColor: tenant.themeColor }}
    >
      <div className="w-full max-w-md space-y-4 text-white">
        <div className="text-center space-y-1 py-3">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-2xl font-black">
            {tenant.name.charAt(0)}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">{tenant.name}</h1>
          {tenant.tagline && <p className="text-sm text-white/85">{tenant.tagline}</p>}
        </div>

        <div className="rounded-3xl bg-white p-5 text-neutral-900 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                Loyalty Member
              </span>
              <h2 className="text-base font-bold">{tenant.rewardName}</h2>
            </div>
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-extrabold">
              {card
                ? `${card.currentStamps}/${tenant.stampsTarget} Stamp`
                : `Target ${tenant.stampsTarget} Stamp`}
            </span>
          </div>

          {card && (
            <div className="grid grid-cols-8 gap-1.5">
              {Array.from({ length: tenant.stampsTarget }).map((_, idx) => (
                <div
                  key={idx}
                  className={`aspect-square rounded-full flex items-center justify-center text-xs font-bold transition ${
                    idx < card.currentStamps
                      ? "text-white shadow"
                      : "bg-neutral-100 text-neutral-400"
                  }`}
                  style={
                    idx < card.currentStamps ? { backgroundColor: tenant.themeColor } : undefined
                  }
                >
                  {idx < card.currentStamps ? "★" : idx + 1}
                </div>
              ))}
            </div>
          )}

          <button
            onClick={() => setActiveSheet(card ? "qr" : "register")}
            className="w-full rounded-2xl py-3.5 px-4 font-bold text-white shadow-md flex items-center justify-center gap-2 active:scale-[0.99] transition"
            style={{ backgroundColor: isRewardReady ? "#059669" : tenant.themeColor }}
          >
            {isRewardReady ? (
              <>
                <Sparkles className="h-5 w-5" /> Klaim Hadiah Gratis di Kasir!
              </>
            ) : card ? (
              <>
                <QrCode className="h-5 w-5" /> Tampilkan QR Member Saya
              </>
            ) : (
              "Mulai Kumpulkan Stamp Gratis →"
            )}
          </button>
        </div>

        <button
          onClick={() => setActiveSheet("menu")}
          className="w-full rounded-2xl bg-white/95 p-4 text-neutral-900 font-bold shadow flex items-center justify-between"
        >
          <span className="flex items-center gap-3">
            <Utensils className="h-5 w-5" style={{ color: tenant.themeColor }} />
            {catalogLabel}
          </span>
          <span className="text-neutral-400">→</span>
        </button>

        <div className="grid grid-cols-2 gap-3">
          {tenant.wifiSsid && (
            <button
              onClick={() => setActiveSheet("wifi")}
              className="rounded-2xl bg-white/95 p-4 text-neutral-900 font-bold shadow flex items-center gap-2.5"
            >
              <Wifi className="h-5 w-5" style={{ color: tenant.themeColor }} />
              <span className="text-sm">Wi-Fi Gratis</span>
            </button>
          )}
          <button
            onClick={() => setActiveSheet("sudoku")}
            className={`rounded-2xl bg-white/95 p-4 text-neutral-900 font-bold shadow flex items-center gap-2.5 ${
              !tenant.wifiSsid ? "col-span-2" : ""
            }`}
          >
            <Grid3X3 className="h-5 w-5" style={{ color: tenant.themeColor }} />
            <span className="text-sm">Main Sudoku</span>
          </button>
        </div>

        <button
          onClick={() => {
            setFbSent(null);
            setActiveSheet("feedback");
          }}
          className="w-full rounded-2xl bg-black/20 backdrop-blur p-4 text-white font-semibold flex items-center justify-between border border-white/15"
        >
          <span className="flex items-center gap-3 text-sm">
            <MessageSquareHeart className="h-5 w-5" />
            Bisikkan Saran Anonim ke Owner
          </span>
          <span>→</span>
        </button>

        <div className="pt-4 text-center space-y-2 text-xs text-white/80">
          {tenant.instagramHandle && (
            <a
              href={`https://instagram.com/${tenant.instagramHandle}`}
              target="_blank"
              rel="noreferrer"
              className="inline-block underline font-semibold"
            >
              @{tenant.instagramHandle}
            </a>
          )}
          {tenant.planTier === "FREE" && (
            <div>
              <Link
                href="/onboarding"
                className="inline-block rounded-full bg-black/25 px-3 py-1 text-[11px]"
              >
                Powered by <strong>LingkarUMKM</strong> — Buat gratis untuk usahamu →
              </Link>
            </div>
          )}
        </div>
      </div>

      {activeSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center"
          onClick={() => setActiveSheet(null)}
        >
          <div
            className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-t-3xl bg-white p-6 text-neutral-900 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-lg">
                {activeSheet === "register" && "Daftar Member Cepat"}
                {activeSheet === "qr" && "Kartu Member Saya"}
                {activeSheet === "menu" && catalogLabel}
                {activeSheet === "wifi" && "Koneksi Wi-Fi Toko"}
                {activeSheet === "sudoku" && "Mini Sudoku"}
                {activeSheet === "feedback" && "Kotak Saran 100% Anonim"}
              </h3>
              <button
                onClick={() => setActiveSheet(null)}
                className="rounded-full bg-neutral-100 p-1.5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {activeSheet === "register" && (
              <form onSubmit={handleRegister} className="space-y-3">
                <input
                  required
                  placeholder="Nama Panggilan"
                  value={regForm.name}
                  onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                  className="w-full rounded-xl border p-3 text-sm"
                />
                <input
                  required
                  type="tel"
                  placeholder="Nomor WhatsApp (contoh: 08123456789)"
                  value={regForm.whatsapp}
                  onChange={(e) => setRegForm({ ...regForm, whatsapp: e.target.value })}
                  className="w-full rounded-xl border p-3 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={1}
                    max={31}
                    placeholder="Tgl Lahir (Opsional)"
                    value={regForm.birthDay}
                    onChange={(e) => setRegForm({ ...regForm, birthDay: e.target.value })}
                    className="rounded-xl border p-3 text-sm"
                  />
                  <input
                    type="number"
                    min={1}
                    max={12}
                    placeholder="Bulan Lahir (1-12)"
                    value={regForm.birthMonth}
                    onChange={(e) => setRegForm({ ...regForm, birthMonth: e.target.value })}
                    className="rounded-xl border p-3 text-sm"
                  />
                </div>
                <p className="text-xs text-neutral-500">
                  Tanpa tahun lahir — khusus untuk pengiriman voucher ulang tahun.
                </p>
                <button
                  disabled={loading}
                  className="w-full rounded-xl py-3.5 font-bold text-white"
                  style={{ backgroundColor: tenant.themeColor }}
                >
                  {loading ? "Membuat Kartu..." : "Buat Kartu & Tampilkan QR"}
                </button>
              </form>
            )}

            {activeSheet === "qr" && card && (
              <div className="text-center space-y-4">
                <p className="text-sm text-neutral-600">
                  Halo <strong>{card.customerName}</strong>, tunjukkan QR ini ke kasir saat membayar:
                </p>
                <div className="mx-auto inline-block rounded-2xl border-2 border-neutral-200 bg-white p-4 shadow-sm">
                  <QRCodeSVG value={card.qrToken} size={190} />
                </div>
                <div>
                  <span className="text-xs text-neutral-400 block">Kode Manual Kasir</span>
                  <span className="font-mono text-xl font-black tracking-widest">
                    {card.manualCode}
                  </span>
                </div>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `Kartu Member ${tenant.name} saya (${card.manualCode}): ${shareUrl}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white"
                >
                  Simpan Link Kartu ke WhatsApp
                </a>
              </div>
            )}

            {activeSheet === "menu" && (
              <div className="space-y-3">
                <div className="relative">
                  <Search className="h-4 w-4 absolute left-3.5 top-3.5 text-neutral-400" />
                  <input
                    placeholder="Cari menu atau layanan..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-xl border bg-neutral-50 pl-10 pr-4 py-2.5 text-sm"
                  />
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  <button
                    onClick={() => setSelectedCat("ALL")}
                    className={`rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap ${
                      selectedCat === "ALL" ? "bg-neutral-900 text-white" : "bg-neutral-100"
                    }`}
                  >
                    Semua
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedCat(c.id)}
                      className={`rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap ${
                        selectedCat === c.id ? "bg-neutral-900 text-white" : "bg-neutral-100"
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
                <div className="space-y-3 divide-y">
                  {categories
                    .filter((c) => selectedCat === "ALL" || c.id === selectedCat)
                    .flatMap((c) => c.items)
                    .filter((i) => i.name.toLowerCase().includes(search.toLowerCase()))
                    .map((item) => (
                      <div
                        key={item.id}
                        className={`pt-3 flex justify-between gap-3 ${
                          !item.isAvailable ? "opacity-45" : ""
                        }`}
                      >
                        <div className="space-y-1">
                          <h4 className="font-bold text-sm">
                            {item.name}{" "}
                            {!item.isAvailable && (
                              <span className="text-red-600 text-xs">(Habis)</span>
                            )}
                          </h4>
                          {item.description && (
                            <p className="text-xs text-neutral-500">{item.description}</p>
                          )}
                          <div className="flex flex-wrap gap-1">
                            {item.tags.map((t) => (
                              <span
                                key={t}
                                className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="font-extrabold text-sm whitespace-nowrap">
                          Rp {item.price.toLocaleString("id-ID")}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {activeSheet === "wifi" && (
              <div className="space-y-3 text-center">
                <div className="rounded-2xl bg-neutral-100 p-4 space-y-1">
                  <div className="text-xs text-neutral-500">Nama Jaringan (SSID)</div>
                  <div className="text-lg font-extrabold">{tenant.wifiSsid}</div>
                  <div className="text-xs text-neutral-500 pt-2">Password</div>
                  <div className="font-mono text-base font-bold">{tenant.wifiPassword}</div>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(tenant.wifiPassword || "");
                    setCopiedWifi(true);
                    setTimeout(() => setCopiedWifi(false), 2500);
                  }}
                  className="w-full rounded-xl py-3.5 font-bold text-white flex items-center justify-center gap-2"
                  style={{ backgroundColor: tenant.themeColor }}
                >
                  {copiedWifi ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                  {copiedWifi
                    ? "Password Tersalin! Buka Pengaturan Wi-Fi HP"
                    : "Salin Password Wi-Fi"}
                </button>
              </div>
            )}

            {activeSheet === "sudoku" && <MiniSudoku storageKey={`sudoku_${tenant.slug}`} />}

            {activeSheet === "feedback" && (
              <div>
                {fbSent ? (
                  <div className="rounded-2xl bg-emerald-50 p-4 text-center space-y-2 text-emerald-900">
                    <p className="font-bold">Terima kasih atas masukan jujur Anda!</p>
                    <p className="text-xs">
                      Demi menjaga privasi Anda di meja saat ini, pesan dijadwalkan baru masuk ke
                      inbox Owner dalam <strong>{fbSent} menit</strong> ke depan.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSendFeedback} className="space-y-3">
                    <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                      Identitas akun maupun perangkat tidak direkam. Pesan ditunda otomatis ~1 jam
                      sebelum diterima Owner.
                    </div>
                    <select
                      value={fbForm.category}
                      onChange={(e) => setFbForm({ ...fbForm, category: e.target.value })}
                      className="w-full rounded-xl border p-3 text-sm"
                    >
                      <option>Rasa & Kualitas</option>
                      <option>Pelayanan Staf</option>
                      <option>Kebersihan & Suasana</option>
                      <option>Harga & Porsi</option>
                    </select>
                    <textarea
                      required
                      rows={4}
                      placeholder="Tulis kritik atau saran jujur Anda untuk pemilik usaha..."
                      value={fbForm.message}
                      onChange={(e) => setFbForm({ ...fbForm, message: e.target.value })}
                      className="w-full rounded-xl border p-3 text-sm"
                    />
                    <button
                      disabled={loading}
                      className="w-full rounded-xl py-3.5 font-bold text-white"
                      style={{ backgroundColor: tenant.themeColor }}
                    >
                      {loading ? "Mengirim..." : "Kirim Secara Anonim"}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
