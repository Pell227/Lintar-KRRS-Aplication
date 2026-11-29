"use client";

import { useMahasiswaAktif } from "@/lib/useMahasiswaAktif";
import BiodataCards from "../components/biodatacard";

export default function BiodataPage() {
  const { mhs, loading } = useMahasiswaAktif();

  if (loading) {
    return <p className="p-8">Memuat biodata...</p>;
  }

  if (!mhs) {
    return <p className="p-8">Data mahasiswa belum ada di database.</p>;
  }

  return (
    <main className="p-8">
      <BiodataCards mhs={mhs} />
    </main>
  );
}
