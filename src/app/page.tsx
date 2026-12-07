import Link from "next/link";
import { Smartphone, Camera, Store, PlusCircle } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-6">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center space-y-2">
          <span className="inline-block rounded-full bg-orange-500/20 text-orange-400 px-3 py-1 text-xs font-bold">
            Multi-Tenant SaaS Starter
          </span>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">LingkarUMKM</h1>
          <p className="text-sm text-neutral-400">
            Pilih salah satu antarmuka di bawah untuk menguji alur Pelanggan, Scanner Kasir, maupun Owner UMKM.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Link
            href="/m/kopi-senja"
            className="rounded-3xl bg-orange-600 p-6 space-y-2 hover:bg-orange-500 transition shadow-lg"
          >
            <Smartphone className="h-7 w-7" />
            <h2 className="font-extrabold text-lg">1. Micro-Hub Pelanggan</h2>
            <p className="text-xs text-white/85">
              Simulasi scan QR meja kafe &ldquo;Kopi Senja&rdquo;: kartu stamp, katalog, Wi-Fi, Sudoku, & saran anonim.
            </p>
          </Link>

          <Link
            href="/staff"
            className="rounded-3xl bg-neutral-900 border border-neutral-800 p-6 space-y-2 hover:border-neutral-600 transition"
          >
            <Camera className="h-7 w-7 text-emerald-400" />
            <h2 className="font-extrabold text-lg">2. PWA Scanner Kasir</h2>
            <p className="text-xs text-neutral-400">
              Login dengan slug <code className="text-white">kopi-senja</code> & PIN <code className="text-white">112233</code> untuk tambah/tukar stamp.
            </p>
          </Link>

          <Link
            href="/dashboard/kopi-senja"
            className="rounded-3xl bg-neutral-900 border border-neutral-800 p-6 space-y-2 hover:border-neutral-600 transition"
          >
            <Store className="h-7 w-7 text-amber-400" />
            <h2 className="font-extrabold text-lg">3. Dashboard Owner</h2>
            <p className="text-xs text-neutral-400">
              Pantau total member, matikan stok menu habis 1-klik, audit log kasir, & baca saran anonim.
            </p>
          </Link>

          <Link
            href="/onboarding"
            className="rounded-3xl bg-neutral-900 border border-neutral-800 p-6 space-y-2 hover:border-neutral-600 transition"
          >
            <PlusCircle className="h-7 w-7 text-sky-400" />
            <h2 className="font-extrabold text-lg">4. Daftar UMKM Baru</h2>
            <p className="text-xs text-neutral-400">
              Wizard pembuatan toko baru (Kafe, Barbershop, atau Laundry) dalam 2 menit.
            </p>
          </Link>
        </div>
      </div>
    </main>
  );
}
