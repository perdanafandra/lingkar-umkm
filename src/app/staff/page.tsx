"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { ShieldAlert, CheckCircle2, Camera } from "lucide-react";

type ScannedCard = {
  id: string;
  customerName: string;
  currentStamps: number;
  stampsTarget: number;
  rewardName: string;
  minutesSinceLast: number | null;
  isCooldownWarning: boolean;
  rawToken: string;
};

export default function StaffScannerPage() {
  const [slug, setSlug] = useState("kopi-senja");
  const [pin, setPin] = useState("");
  const [session, setSession] = useState<{ staffName: string; tenantName: string } | null>(null);

  const [manualInput, setManualInput] = useState("");
  const [scanned, setScanned] = useState<ScannedCard | null>(null);
  const [receiptNote, setReceiptNote] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const scannerRef = useRef<{ clear: () => Promise<void> } | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/staff/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, pin, action: "VERIFY_PIN" }),
    });
    const data = await res.json();
    if (res.ok) setSession(data);
    else alert(data.error);
  };

  const lookupCard = useCallback(
    async (codeOrToken: string) => {
      const res = await fetch("/api/staff/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, pin, codeOrToken, action: "LOOKUP" }),
      });
      const data = await res.json();
      if (res.ok) setScanned({ ...data.card, rawToken: codeOrToken });
      else alert(data.error);
    },
    [slug, pin]
  );

  useEffect(() => {
    if (!session || scanned) return;
    let mounted = true;

    import("html5-qrcode").then(({ Html5QrcodeScanner }) => {
      if (!mounted) return;
      const scanner = new Html5QrcodeScanner(
        "qr-reader",
        { fps: 10, qrbox: { width: 220, height: 220 } },
        false
      );
      scanner.render(
        (decodedText) => {
          scanner.clear().catch(() => {});
          lookupCard(decodedText);
        },
        () => {}
      );
      scannerRef.current = scanner;
    });

    return () => {
      mounted = false;
      scannerRef.current?.clear().catch(() => {});
    };
  }, [session, scanned, lookupCard]);

  const executeTransaction = async (action: "ADD_STAMP" | "REDEEM") => {
    if (!scanned) return;
    const res = await fetch("/api/staff/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug,
        pin,
        codeOrToken: scanned.rawToken,
        action,
        delta: 1,
        receiptNote,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(150);
      setToast(`Berhasil! Saldo sekarang: ${data.currentStamps} Stamp`);
      setScanned(null);
      setManualInput("");
      setReceiptNote("");
      setTimeout(() => setToast(null), 3000);
    } else {
      alert(data.error);
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-neutral-900 text-white flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-3xl bg-neutral-800 p-6 space-y-4"
        >
          <h1 className="text-xl font-extrabold text-center">Login Scanner Kasir</h1>
          <div>
            <label className="text-xs text-neutral-400">ID Slug Toko</label>
            <input
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full rounded-xl bg-neutral-900 border border-neutral-700 p-3 text-sm mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-neutral-400">PIN Staf 6-Digit (Demo: 112233)</label>
            <input
              required
              type="password"
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full rounded-xl bg-neutral-900 border border-neutral-700 p-3 text-center font-mono text-xl tracking-widest mt-1"
            />
          </div>
          <button className="w-full rounded-xl bg-orange-600 py-3.5 font-bold">
            Buka Kamera Scanner
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-4 flex flex-col items-center">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between rounded-2xl bg-neutral-900 px-4 py-3">
          <div>
            <div className="text-xs text-neutral-400">{session.tenantName}</div>
            <div className="font-bold text-sm">Bertugas: {session.staffName}</div>
          </div>
          <button onClick={() => setSession(null)} className="text-xs text-red-400 underline">
            Ganti Staf
          </button>
        </div>

        {toast && (
          <div className="rounded-2xl bg-emerald-600 p-3 text-sm font-bold flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5" /> {toast}
          </div>
        )}

        {!scanned ? (
          <div className="space-y-4">
            <div className="rounded-3xl bg-neutral-900 p-4 overflow-hidden">
              <div className="flex items-center gap-2 text-xs text-neutral-400 pb-2">
                <Camera className="h-4 w-4" /> Arahkan kamera ke QR Pelanggan
              </div>
              <div id="qr-reader" className="rounded-xl overflow-hidden bg-white text-neutral-900" />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                lookupCard(manualInput);
              }}
              className="rounded-2xl bg-neutral-900 p-4 space-y-2"
            >
              <label className="text-xs text-neutral-400">
                Kamera buram? Ketik Kode 6-Digit Pelanggan:
              </label>
              <div className="flex gap-2">
                <input
                  placeholder="Contoh: AB92KL"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  className="flex-1 rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2.5 uppercase font-mono"
                />
                <button className="rounded-xl bg-orange-600 px-4 font-bold text-sm">Cek</button>
              </div>
            </form>
          </div>
        ) : (
          <div className="rounded-3xl bg-neutral-900 p-6 space-y-4 border border-neutral-800">
            <div className="text-center">
              <span className="text-xs text-neutral-400">Pelanggan Terdeteksi</span>
              <h2 className="text-2xl font-black">{scanned.customerName}</h2>
              <p className="text-orange-400 font-bold text-lg mt-1">
                {scanned.currentStamps} / {scanned.stampsTarget} Stamp
              </p>
            </div>

            {scanned.isCooldownWarning && (
              <div className="rounded-2xl bg-amber-500/20 border border-amber-500 p-3 text-xs text-amber-200 flex gap-2">
                <ShieldAlert className="h-5 w-5 shrink-0 text-amber-400" />
                <span>
                  <strong>Peringatan Anti-Fraud:</strong> Pelanggan ini baru saja menerima stamp{" "}
                  {scanned.minutesSinceLast} menit yang lalu. Pastikan ada nota transaksi baru.
                </span>
              </div>
            )}

            <input
              placeholder="Nomor Nota / Catatan Kasir (Opsional)"
              value={receiptNote}
              onChange={(e) => setReceiptNote(e.target.value)}
              className="w-full rounded-xl bg-neutral-950 border border-neutral-800 p-3 text-sm"
            />

            <div className="space-y-2 pt-2">
              <button
                onClick={() => executeTransaction("ADD_STAMP")}
                className="w-full rounded-2xl bg-emerald-600 py-4 font-extrabold text-base"
              >
                + Konfirmasi Tambah 1 Stamp
              </button>

              {scanned.currentStamps >= scanned.stampsTarget && (
                <button
                  onClick={() => executeTransaction("REDEEM")}
                  className="w-full rounded-2xl bg-orange-600 py-3.5 font-extrabold text-sm"
                >
                  Tukarkan {scanned.rewardName} (-{scanned.stampsTarget} Stamp)
                </button>
              )}

              <button
                onClick={() => setScanned(null)}
                className="w-full py-2 text-xs text-neutral-400"
              >
                Batal / Scan Berikutnya
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
