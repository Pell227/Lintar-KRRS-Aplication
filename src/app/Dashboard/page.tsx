"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import book from "../Assets/book.png";
import mainprof from "../Assets/mainprof.jpg";
import { useTheme } from "../components/themeprovider";
import { useMahasiswaAktif } from "@/lib/useMahasiswaAktif";

const warna = [
  "bg-[#D72323] text-white",
  "bg-white text-black",
  "bg-slate-900 text-white",
];

const hariKal = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

interface AkademikState {
  ipk: number;
  ips: number;
  sks: number;
  kehadiran: number;
}

interface SesiJadwal {
  sesi: number;
  hari: string;
  mulai: string;
  selesai: string;
  ruang: string;
}

interface MatakuliahApi {
  _id: string;
  kode: string;
  nama: string;
  kelas: string;
  jadwal: SesiJadwal[];
}

interface JadwalItem {
  id: string;
  kode: string;
  matkul: string;
  hari: string;
  jam: string;
  ruang: string;
  sesi: number;
  kelas: string;
}

interface PengumumanItem {
  _id?: string;
  id?: string;
  Judul?: string;
  Tanggal?: string;
  Isi?: string;
}

interface DosenPa {
  _id: string;
  nama: string;
  idDosen: string;
  email: string;
  ruangan: string;
  kodeTeams: string;
  foto: string;
  jadwalKonsultasi: string;
  aktif: boolean;
}

export default function Dashboard() {
  const router = useRouter();
  const { mhs, loading } = useMahasiswaAktif();

  const [akademik, setAkademik] = useState<AkademikState>({
    ipk: 0,
    ips: 0,
    sks: 0,
    kehadiran: 0,
  });
  const [jadwal, setJadwal] = useState<JadwalItem[]>([]);
  const [dosenPa, setDosenPa] = useState<DosenPa | null>(null);
  const [pengumuman, setPengumuman] = useState<PengumumanItem[]>([]);
  const [loadingDash, setLoadingDash] = useState(true);
  const [loadingPengumuman, setLoadingPengumuman] = useState(true);

  useEffect(() => {
    fetch("/api/pengumuman")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : [];
        setPengumuman(list.slice(0, 3));
      })
      .finally(() => setLoadingPengumuman(false));
  }, []);

  useEffect(() => {
    if (!mhs?.NIM) return;

    const nim = encodeURIComponent(mhs.NIM);
    setLoadingDash(true);

    Promise.all([
      fetch(`/api/dashboard?nim=${nim}`).then((res) =>
        res.ok ? res.json() : null,
      ),
      fetch(`/api/jadwal-mahasiswa?nim=${nim}`).then((res) =>
        res.ok ? res.json() : null,
      ),
      fetch(`/api/dosenpembimbing/${nim}`).then((res) =>
        res.ok ? res.json() : null,
      ),
      fetch(`/api/khs?nim=${nim}`).then((res) => 
        res.ok ? res.json() : null,
      ),
    ])
      .then(([dashData, jadwalData, dosenData, khsData]) => {
        if (dashData?.akademik) {
          setAkademik({
            ipk: dashData.akademik.ipk ?? 0,
            ips: dashData.akademik.ips ?? 0,
            sks: khsData?.[0]?.kreditDiperoleh ?? 0,
            kehadiran: dashData.akademik.kehadiran ?? 0,
          });
        }

        if (jadwalData?.success && Array.isArray(jadwalData.data)) {
          const daftarMk: MatakuliahApi[] = jadwalData.data;
          const gabungan: JadwalItem[] = daftarMk.flatMap((mk) =>
            (mk.jadwal ?? []).map((sesi, idx) => ({
              id: `${mk._id}-${sesi.sesi}-${idx}`,
              kode: mk.kode,
              matkul: mk.nama,
              hari: sesi.hari,
              jam: `${sesi.mulai} - ${sesi.selesai}`,
              ruang: sesi.ruang,
              sesi: sesi.sesi,
              kelas: mk.kelas,
            })),
          );
          setJadwal(gabungan);
        } else {
          setJadwal([]);
        }

        if (dosenData?.success && dosenData?.data?.dosen) {
          setDosenPa(dosenData.data.dosen);
        } else {
          setDosenPa(null);
        }
      })
      .finally(() => setLoadingDash(false));
  }, [mhs?.NIM]);

  const now = new Date();
  const tahun = now.getFullYear();
  const bulan = now.getMonth();
  const tglHariIni = now.getDate();
  const judulBulan = now.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
  const tanggalPanjang = now.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });

  const namaHariIni = now.toLocaleDateString("id-ID", {
    weekday: "long",
    timeZone: "Asia/Jakarta",
  });

  const jadwalHariIni = jadwal
    .filter((j) => j.hari?.trim().toLowerCase() === namaHariIni.toLowerCase())
    .sort((a, b) => a.jam.localeCompare(b.jam));

  const besok = new Date(now);
  besok.setDate(now.getDate() + 1);
  const namaHariBesok = besok.toLocaleDateString("id-ID", {
    weekday: "long",
    timeZone: "Asia/Jakarta",
  });
  const tanggalBesok = besok.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });

  const jadwalBesok = jadwal
    .filter((j) => j.hari?.trim().toLowerCase() === namaHariBesok.toLowerCase())
    .sort((a, b) => a.jam.localeCompare(b.jam));

  const kosong = new Date(tahun, bulan, 1).getDay();
  const jumlahHari = new Date(tahun, bulan + 1, 0).getDate();
  const sel = [
    ...Array(kosong).fill(null),
    ...Array.from({ length: jumlahHari }, (_, i) => i + 1),
  ];

  const { theme } = useTheme();
  const isDark = theme === "dark";
  const gradient = isDark
    ? "linear-gradient(to right, #82adca, #074a76)"
    : "linear-gradient(to right, #D72323, #F5EFE1)";
  const textColor = "text-white";
  const borderColor = isDark ? "border-white/40" : "border-black/20";
  const innerBg = isDark ? "bg-white/10 text-white" : "bg-white text-black";
  const subText = isDark ? "text-white/60" : "text-black/60";

  const isLoadingAll = loading || loadingDash;

  const formatTanggalPengumuman = (tgl?: string) => {
    if (!tgl) return "-";
    const parsed = new Date(tgl);
    if (Number.isNaN(parsed.getTime())) return tgl;
    return parsed.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
      <div className="grid content-start gap-4">
        <div
          className={`flex min-h-[120px] items-center justify-between rounded-2xl px-5 py-3 border-solid border-2 ${borderColor} ${textColor}`}
          style={{ background: gradient }}
        >
          <div>
            <h1 className="font-serif text-3xl font-normal tracking-wide uppercase">
              WELCOME BACK, {loading ? "..." : (mhs?.Nama ?? "-")}!
            </h1>
            <p className="mt-1 font-serif text-sm opacity-80">
              {loading
                ? "Memuat data..."
                : `${mhs?.NIM ?? "-"} · ${mhs?.Jurusan ?? "-"}`}
            </p>
          </div>
          <img
            src={book.src}
            alt=""
            className="mr-2 h-40 w-auto object-contain"
          />
        </div>

        <div
          className="gap-3"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          }}
        >
          <div
            className={`relative flex min-h-[120px] flex-col justify-between rounded-2xl p-3 border-solid border-2 ${borderColor} ${textColor}`}
            style={{ background: gradient }}
          >
            <p className="text-sm">IPK</p>
            <i
              className="fa-solid fa-graduation-cap text-5xl"
              style={{
                position: "absolute",
                top: "50%",
                right: 12,
                transform: "translateY(-50%)",
              }}
            />
            <p className="text-xl font-semibold">
              {isLoadingAll ? "..." : akademik.ipk}
            </p>
          </div>

          <div
            className={`relative flex min-h-[120px] flex-col justify-between rounded-2xl p-3 border-solid border-2 ${borderColor} ${textColor}`}
            style={{ background: gradient }}
          >
            <p className="text-sm">IPS</p>
            <i
              className="fa-regular fa-file-lines text-5xl"
              style={{
                position: "absolute",
                top: "50%",
                right: 12,
                transform: "translateY(-50%)",
              }}
            />
            <p className="text-xl font-semibold">
              {isLoadingAll ? "..." : akademik.ips}
            </p>
          </div>

          <div
            className={`relative flex min-h-[120px] flex-col justify-between rounded-2xl p-3 border-solid border-2 ${borderColor} ${textColor}`}
            style={{ background: gradient }}
          >
            <p className="text-sm">Total SKS</p>
            <i
              className="fa-solid fa-book text-5xl"
              style={{
                position: "absolute",
                top: "50%",
                right: 12,
                transform: "translateY(-50%)",
              }}
            />
            <p className="text-xl font-semibold">
              {isLoadingAll ? "..." : akademik.sks}
            </p>
          </div>

          <div
            className={`relative flex min-h-[120px] flex-col justify-between rounded-2xl p-3 border-solid border-2 ${borderColor} ${textColor}`}
            style={{ background: gradient }}
          >
            <p className="text-sm">Kehadiran</p>
            <i
              className="fa-solid fa-chart-line text-5xl"
              style={{
                position: "absolute",
                top: "50%",
                right: 12,
                transform: "translateY(-50%)",
              }}
            />
            <p className="text-xl font-semibold">
              {isLoadingAll ? "..." : `${akademik.kehadiran}%`}
            </p>
          </div>
        </div>

        <div
          className="gap-3"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          }}
        >
          <div
            className={`rounded-2xl p-4 border-solid border-2 ${borderColor} ${textColor}`}
            style={{ background: gradient }}
          >
            <h2 className="mb-3 font-serif text-xl uppercase">Dosen Wali</h2>
            <div className={`rounded-xl p-4 ${innerBg}`}>
              {isLoadingAll ? (
                <p className={`py-4 text-center text-xs ${subText}`}>
                  Memuat data dosen...
                </p>
              ) : !dosenPa ? (
                <p className={`py-4 text-center text-xs ${subText}`}>
                  Informasi dosen pembimbing belum tersedia.
                </p>
              ) : (
                <>
                  <p className="font-serif text-xl font-semibold">
                    {dosenPa.nama}
                  </p>
                  <p className="text-xs font-semibold">
                    Dosen Pembimbing Akademik
                  </p>
                  <p className={`text-xs ${subText}`}>
                    Kode Dosen : {dosenPa.idDosen}
                  </p>

                  <ul className="mt-4 space-y-3 text-sm font-medium">
                    <li className="flex items-center gap-3">
                      <span>✉️</span>
                      <span className="break-all underline">
                        {dosenPa.email || "-"}
                      </span>
                    </li>
                    <li className="flex items-center gap-3">
                      <span>💬</span>
                      <span>Teams: {dosenPa.kodeTeams || "-"}</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <span>📍</span>
                      <span>{dosenPa.ruangan || "-"}</span>
                    </li>
                    {dosenPa.jadwalKonsultasi && (
                      <li className="flex items-center gap-3">
                        <span>🕒</span>
                        <span>{dosenPa.jadwalKonsultasi}</span>
                      </li>
                    )}
                  </ul>
                </>
              )}
            </div>
          </div>

          <div
            className={`rounded-2xl p-4 border-solid border-2 ${borderColor} ${textColor}`}
            style={{ background: gradient }}
          >
            <h2 className="mb-3 font-serif text-xl uppercase">Jadwal</h2>
            <div className={`rounded-xl p-4 ${innerBg}`}>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span>{tanggalPanjang}</span>
                <button
                  type="button"
                  onClick={() => router.push("/akademik")}
                  className="cursor-pointer underline"
                >
                  Lihat semua
                </button>
              </div>

              {isLoadingAll ? (
                <p className={`py-4 text-center text-xs ${subText}`}>
                  Memuat jadwal...
                </p>
              ) : jadwalHariIni.length === 0 ? (
                <p className={`py-4 text-center text-xs ${subText}`}>
                  Tidak ada jadwal kuliah hari ini ({namaHariIni}).
                </p>
              ) : (
                <ul>
                  {jadwalHariIni.map((j) => (
                    <li
                      key={j.id}
                      className={`flex gap-3 border-t py-2 text-xs first:border-t-0 ${isDark ? "border-white/20" : ""}`}
                    >
                      <span className="w-20 shrink-0">{j.jam}</span>
                      <div>
                        <p className="font-semibold">{j.matkul}</p>
                        <p className={subText}>
                          {j.hari} · {j.ruang}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div
          className={`rounded-2xl p-4 border-solid border-2 ${borderColor} ${textColor}`}
          style={{ background: gradient }}
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-serif text-xl uppercase">Jadwal Besok</h2>
            <span className="text-xs opacity-90">{tanggalBesok}</span>
          </div>
          <div className={`rounded-xl p-4 ${innerBg}`}>
            {isLoadingAll ? (
              <p className={`py-4 text-center text-xs ${subText}`}>
                Memuat jadwal besok...
              </p>
            ) : jadwalBesok.length === 0 ? (
              <p className={`py-4 text-center text-xs ${subText}`}>
                Tidak ada jadwal kuliah besok ({namaHariBesok}).
              </p>
            ) : (
              <ul>
                {jadwalBesok.map((j) => (
                  <li
                    key={j.id}
                    className={`flex items-center justify-between gap-3 border-t py-2.5 text-xs first:border-t-0 ${isDark ? "border-white/20" : ""}`}
                  >
                    <div className="flex gap-3">
                      <span className="w-24 shrink-0 font-medium">{j.jam}</span>
                      <div>
                        <p className="font-semibold">{j.matkul}</p>
                        <p className={subText}>
                          Sesi {j.sesi} · {j.ruang} · Kelas {j.kelas}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <aside
        className={`content-start rounded-2xl p-4 border-solid border-2 ${borderColor} ${textColor}`}
        style={{ background: gradient }}
      >
        <div className="flex flex-col items-center">
          <div
            className="flex items-center justify-center overflow-hidden rounded-full bg-slate-700 font-serif text-3xl text-white"
            style={{ width: 80, height: 80 }}
          >
            <img
              src={mhs?.foto || mainprof.src}
              alt="Profile"
              className="h-full w-full rounded-full object-cover"
            />
          </div>
          <p className="mt-1 font-serif text-lg">
            {loading ? "..." : (mhs?.Nama ?? "-")}
          </p>
          <button
            onClick={() => router.push("/profile")}
            className={`mt-1 rounded-full border-2 px-4 py-0.5 font-serif text-base font-semibold ${borderColor} ${innerBg}`}
          >
            Profile
          </button>
        </div>

        <div className={`mt-4 rounded-xl p-3 ${innerBg}`}>
          <p className="mb-2 text-center text-sm font-semibold capitalize">
            {judulBulan}
          </p>
          <div
            className="gap-y-1 text-center text-[11px]"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
            }}
          >
            {hariKal.map((h) => (
              <span
                key={h}
                className={isDark ? "text-white/50" : "text-slate-400"}
              >
                {h}
              </span>
            ))}
            {sel.map((tgl, i) => (
              <span
                key={i}
                className={
                  tgl === tglHariIni
                    ? `rounded-md py-1 ${isDark ? "bg-white text-black" : "bg-slate-900 text-white"}`
                    : "py-1"
                }
              >
                {tgl}
              </span>
            ))}
          </div>
        </div>

        <h2 className="mt-4 mb-3 font-serif text-lg">Pengumuman</h2>
        <div className="pt-3">
          {loadingPengumuman ? (
            <p className="py-4 text-center text-xs opacity-80">
              Memuat pengumuman...
            </p>
          ) : pengumuman.length === 0 ? (
            <p className="py-4 text-center text-xs opacity-80">
              Belum ada pengumuman.
            </p>
          ) : (
            pengumuman.map((item, i) => (
              <article
                key={item._id ?? item.id ?? i}
                onClick={() => router.push("/pengumuman")}
                className={`relative min-h-[150px] cursor-pointer rounded-xl border p-4 shadow-md
                  transition-all duration-300 ease-out
                  ${i > 0 ? "-mt-10" : ""}
                  ${i % 2 === 0 ? "rotate-[0.6deg]" : "-rotate-[0.6deg]"}
                  hover:z-20 hover:-translate-y-5 hover:rotate-0 hover:shadow-xl
                  ${warna[i % warna.length]}`}
              >
                <p className="text-xs opacity-70">
                  {formatTanggalPengumuman(item.Tanggal)}
                </p>
                <h3 className="mt-2 text-xl font-bold leading-tight">
                  {item.Judul ?? "-"}
                </h3>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push("/pengumuman");
                  }}
                  className="mt-4 rounded-full border px-3 py-1 text-xs"
                >
                  READ MORE
                </button>
              </article>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
