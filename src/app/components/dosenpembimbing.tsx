"use client";

import { useEffect, useState } from "react";

interface Dosen {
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

export default function DosenPembimbing() {
    const [dosen, setDosen] = useState<Dosen | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDosen = async () => {
            try {
                const rawUser = localStorage.getItem("lintar-user");

                if (!rawUser) {
                    throw new Error("Silakan login terlebih dahulu.");
                }

                const user = JSON.parse(rawUser);

                if (!user.NIM) {
                    throw new Error("NIM mahasiswa tidak ditemukan.");
                }

                const response = await fetch(
                    `/api/dosenpembimbing/${encodeURIComponent(user.NIM)}`
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Gagal mengambil data dosen."
                    );
                }

                setDosen(result.data.dosen);
            } catch (err) {
                console.error("Gagal mengambil dosen pembimbing:", err);

                setError(
                    err instanceof Error
                        ? err.message
                        : "Data dosen gagal dimuat."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDosen();
    }, []);

    return (
        <section className="mb-8">

            <div className="rounded-t-xl bg-[#D72323] px-6 py-5 dark:bg-[#76ABAE]">
                <p className="text-xs font-semibold tracking-wider text-red-100 dark:text-[#222831]/70">
                    INFORMASI AKADEMIK
                </p>

                <h2 className="mt-1 text-xl font-bold text-white dark:text-[#222831]">
                    Dosen Pembimbing Akademik
                </h2>

                <p className="mt-1 text-sm text-red-100 dark:text-[#222831]/80">
                    Informasi dosen pembimbing akademik mahasiswa.
                </p>
            </div>

            <div className="rounded-b-xl border border-border-color bg-surface p-6 shadow-sm transition-colors duration-200">

                {loading && (
                    <div className="py-10 text-center text-foreground/60">
                        Memuat informasi dosen...
                    </div>
                )}

                {error && (
                    <div className="rounded-xl bg-red-100 p-4 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
                        {error}
                    </div>
                )}

                {!loading && !error && !dosen && (
                    <div className="py-10 text-center text-foreground/60">
                        Informasi dosen belum tersedia.
                    </div>
                )}

                {!loading && !error && dosen && (
                    <div className="rounded-xl border border-[#D72323]/20 bg-[#D72323]/5 p-5 transition-colors duration-200 dark:border-[#76ABAE]/30 dark:bg-[#76ABAE]/10">

                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

                            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-[#D72323] dark:bg-[#76ABAE]">
                                {dosen.foto ? (
                                    <img
                                        src={dosen.foto}
                                        alt={dosen.nama}
                                        className="h-24 w-24 rounded-full object-cover"
                                    />
                                ) : (
                                    <span className="text-3xl font-bold text-white dark:text-[#222831]">
                                        {dosen.nama
                                            .split(" ")
                                            .filter(Boolean)
                                            .slice(0, 2)
                                            .map((kata) => kata[0])
                                            .join("")
                                            .toUpperCase()}
                                    </span>
                                )}
                            </div>

                            <div className="flex-1">
                                <p className="text-sm font-medium text-foreground/60">
                                    Dosen Pembimbing Akademik
                                </p>

                                <h3 className="mt-2 text-xl font-bold text-[#D72323] dark:text-[#76ABAE]">
                                    {dosen.nama}
                                </h3>

                                <div className="mt-4 inline-flex flex-col rounded-lg border border-[#D72323]/20 bg-white px-5 py-3 dark:border-[#76ABAE]/30 dark:bg-[#222831]">
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        Kode Dosen
                                    </p>

                                    <p className="mt-1 font-bold text-[#D72323] dark:text-[#76ABAE]">
                                        {dosen.idDosen}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <div className="mt-6 border-t border-border-color pt-4">
                    <p className="text-xs text-foreground/60">
                        Tiap mahasiswa memiliki dosen pembimbing akademik yang bertugas membimbing dan memberikan arahan terkait kegiatan akademik. Jika terdapat pertanyaan atau kendala, silakan hubungi dosen pembimbing akademik Anda.
                    </p>
                </div>

            </div>
        </section>
    );
}
