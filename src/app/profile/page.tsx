"use client";

import Link from "next/link";
import { useMahasiswaAktif } from "@/lib/useMahasiswaAktif";
import HoloKtm from "../components/holoktm";
import ProfileShell from "../components/profileshell";
import mainprof from "../Assets/mainprof.jpg";

export default function ProfilePage() {
  const { mhs, loading } = useMahasiswaAktif();

  if (loading) {
    return (
      <ProfileShell>
        <p className="p-8">Memuat data mahasiswa...</p>
      </ProfileShell>
    );
  }

  if (!mhs) {
    return (
      <ProfileShell>
        <p className="p-8">Data mahasiswa belum ada di database.</p>
      </ProfileShell>
    );
  }

  return (
    <ProfileShell>
      <Link href="/biodata" className="block cursor-pointer">
        <HoloKtm
          nama={mhs.Nama}
          prodi={mhs.Jurusan}
          fakultas={mhs.Fakultas}
          nim={mhs.NIM}
          foto={mhs.foto || mainprof.src}
        />
      </Link>
    </ProfileShell>
  );
}
