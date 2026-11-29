'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { KHS_PATH, bobotKualitas, findCourse, nilaiAngka, type Semester } from "../data/dataKHS";
import { useCurrentNim } from "../data/useCurrentNim";

const cell = "border border-foreground px-2 py-2";

export default function CourseDetailPage() {
    const { id } = useParams<{ id: string }>();
    const nim = useCurrentNim();
    const [semesters, setSemesters] = useState<Semester[] | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (!nim) return;
        let cancelled = false;

        fetch(`/api/khs?nim=${encodeURIComponent(nim)}`)
            .then((res) => {
                if (!res.ok) throw new Error("request failed");
                return res.json() as Promise<Semester[]>;
            })
            .then((data) => {
                if (!cancelled) setSemesters(data);
            })
            .catch(() => {
                if (!cancelled) setFailed(true);
            });

        return () => {
            cancelled = true;
        };
    }, [nim]);

    if (failed) {
        return <p className="p-12 md:p-8 text-foreground">Gagal memuat data nilai.</p>;
    }
    if (!semesters) {
        return <p className="p-12 md:p-8 text-foreground">Memuat data nilai...</p>;
    }

    const found = findCourse(semesters, decodeURIComponent(id));
    if (!found) {
        return <p className="p-12 md:p-8 text-foreground">Mata kuliah tidak ditemukan.</p>;
    }

    const { course, semester } = found;

    return (
        <div className="p-12 md:p-8 text-foreground">
            <div className="grid gap-4 border-2 border-foreground bg-surface p-12">
                <header className="grid grid-cols-12 items-start gap-4">
                    <div className="col-span-12 md:col-span-3">
                        <Link
                            href={KHS_PATH}
                            className="inline-block border-2 border-foreground px-6 py-2 hover:cursor-pointer"
                        >
                            Kembali
                        </Link>
                    </div>
                    <div className="col-span-12 text-center md:col-span-6">
                        <h1 className="text-3xl font-semibold">Detail Mata Kuliah</h1>
                        <p className="text-xl">{semester.label}</p>
                    </div>
                </header>

                <table className="w-64 border-collapse">
                    <tbody>
                        <tr>
                            <th className={`${cell} text-left`}>id MK</th>
                            <td className={cell}>{course.id}</td>
                        </tr>
                        <tr>
                            <th className={`${cell} text-left`}>Mata Kuliah</th>
                            <td className={cell}>{course.nama}</td>
                        </tr>
                        <tr>
                            <th className={`${cell} text-left`}>Kredit (SKS)</th>
                            <td className={cell}>{course.sks}</td>
                        </tr>
                        <tr>
                            <th className={`${cell} text-left`}>Status</th>
                            <td className={cell}>{course.status}</td>
                        </tr>
                    </tbody>
                </table>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] border-collapse text-center">
                        <thead>
                            <tr>
                                <th className={cell}>Tugas</th>
                                <th className={cell}>UTS</th>
                                <th className={cell}>UAS</th>
                                <th className={cell}>Nilai (Angka)</th>
                                <th className={cell}>Nilai (Huruf)</th>
                                <th className={cell}>Bobot kualitas</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td className={cell}>{course.tugas.toFixed(2)}</td>
                                <td className={cell}>{course.uts.toFixed(2)}</td>
                                <td className={cell}>{course.uas.toFixed(2)}</td>
                                <td className={`${cell} font-semibold`}>{nilaiAngka(course).toFixed(2)}</td>
                                <td className={cell}>{course.huruf}</td>
                                <td className={cell}>{bobotKualitas(course).toFixed(2)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}