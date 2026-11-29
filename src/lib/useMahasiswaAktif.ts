"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export interface MahasiswaAktif {
  NIM: string;
  Nama: string;
  tgllahir: string;
  Fakultas: string;
  Jurusan: string;
  Agama: string;
  Email: string;
  Sekolah: string;
  Ijazah: string;
  tglijazah: string;
  namaortu: string;
  alamat: string;
  NoHp: string;
  foto: string;
}

export function useMahasiswaAktif() {
  const router = useRouter();
  const [mhs, setMhs] = useState<MahasiswaAktif | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem("lintar-user");
    if (!raw) {
      router.replace("/auth/login");
      return;
    }

    const user = JSON.parse(raw);

    fetch(`/api/profile?nim=${encodeURIComponent(user.NIM)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setMhs(data))
      .finally(() => setLoading(false));
  }, [router]);

  return { mhs, loading };
}
