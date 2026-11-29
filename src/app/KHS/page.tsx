'use client';

import { Printer } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
import PrintStyles from "../components/Print";
import { KHS_PATH, bobotKualitas, nilaiAngka, type Semester } from "./data/dataKHS";
import { useCurrentNim } from "./data/useCurrentNim";
import AnimatedPrinter from "@/app/components/printer";
import HoverGifButton from "../components/gif";

const columns = [
    "No", "Kode MK", "Nama Mata Kuliah",
    "Status", "Kredit (SKS)", "Nilai (Huruf)",
    "Nilai (Angka)", "Bobot kualitas (sksN)", "ket",
];

const cell = "border border-foreground px-2 py-2";
const point = 14;
const gap = 4;
const TOTAL_SEMESTERS = 8;

const RED_X = `url("data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">' +
    '<path d="M5 5l14 14M19 5L5 19" stroke="white" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M5 5l14 14M19 5L5 19" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round"/>' +
    "</svg>",
)}") 12 12, not-allowed`;

function chevron(first: boolean, last: boolean): string {
    const right = last
        ? "100% 0, 100% 100%"
        : `calc(100% - ${point}px) 0, 100% 50%, calc(100% - ${point}px) 100%`;
    
    const left = first ? "" : `, ${point}px 50%`;
    return `polygon(0 0, ${right}, 0 100%${left})`;
}

export default function KhsPage() {
    const nim = useCurrentNim();
    const [semesters, setSemesters] = useState<Semester[] | null>(null);
    const [failed, setFailed] = useState(false);
    const [detailOpen, setDetailOpen] = useState(false);
    const [semesterId, setSemesterId] = useState<string | null>(null);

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
    }, []);

    if (failed) {
        return <p className="p-12 md:p-8 text-foreground">Gagal memuat data nilai.</p>;
    }
    if (!semesters) {
        return <p className="p-12 md:p-8 text-foreground">Memuat data nilai...</p>;
    }
    if (semesters.length === 0) {
        return <p className="p-12 md:p-8 text-foreground">Belum ada data nilai.</p>;
    }

    const semester = semesters.find((s) => s.id === semesterId) ?? semesters[0];
    const timeline = [...semesters].reverse();

    const slots = Array.from(
    { length: Math.max(TOTAL_SEMESTERS, timeline.length) },
    (_, i) => timeline[i] ?? null,
    );

    function selectSemester(id: string) {
        setSemesterId(id);
        setDetailOpen(false);
    }

    return (
        <div
        style={
            detailOpen
                ? {
                      cursor: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='%23000000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cline x1='21' y1='21' x2='16.65' y2='16.65'/%3E%3C/svg%3E") 10 10, zoom-in`,
                  }
                : undefined
            }
            className={`p-12 md:p-8 text-foreground ${detailOpen ? "cursor-zoom-in" : ""}`}
        >

        <div className="p-12 md:p-8 text-foreground">
            <PrintStyles />

            <div id="forPrint" className="grid gap-4 border-2 border-foreground dark:border-[#2F578A] bg-surface p-12 rounded-2xl ">
                <nav
                    aria-label="Pilih semester"
                    className="-mx-12 -mt-12 overflow-x-auto rounded-t-[14px] border-b-2 border-foreground print:hidden"
                >
                    <ol className="flex min-w-max">
                        {slots.map((slot, i) => {
                            const locked = slot === null;
                            const active = slot !== null && slot.id === semester.id;

                            return (
                                <li
                                    key={slot?.id ?? `locked-${i}`}
                                    className="min-w-24 flex-1"
                                    style={{ marginLeft: i === 0 ? 0 : -(point - gap) }}
                                >
                                <button
                                    type="button"
                                    disabled={locked}
                                    onClick={() => slot && selectSemester(slot.id)}
                                    aria-current={active ? "step" : undefined}
                                    aria-label={slot ? slot.label : `Semester ${i + 1} (belum dapat diakses)`}
                                    title={slot ? slot.label : "Belum dapat diakses"}
                                    style={{
                                        clipPath: chevron(i === 0, i === slots.length - 1),
                                        cursor: locked ? RED_X : undefined,
                                    }}
                                    className={`flex h-16 w-full items-center justify-center transition-colors  ${
                                        locked
                                            ? "bg-foreground/5 "
                                            : active
                                              ? "bg-[#D72323] dark:bg-[#2F578A] hover:cursor-pointer"
                                              : "bg-foreground/15 hover:bg-foreground/30 focus-visible:bg-foreground/30 hover:cursor-pointer"
                                    }`}
                                >
                                    <span
                                        className={`text-3xl font-black ${
                                            active
                                                ? "text-[#e48209] dark:text-[#2F578A] [-webkit-text-stroke:2px_#e48209]"
                                                : "text-transparent [-webkit-text-stroke:2px_#999999]"
                                        } ${locked ? "opacity-30" : ""}`}
                                    >
                                {i + 1}
                            </span>
                        </button>
                    </li>
                );
            })}
        </ol>
    </nav>

                <header className="grid grid-cols-12 items-start gap-4">
                    <div className="col-span-12 text-center md:col-span-6 md:col-start-4">
                        <h1 className="text-3xl font-semibold">Kartu Hasil Studi</h1>
                        <p className="text-xl">{semester.label}</p>
                    </div>
                    <div className="col-span-12 flex justify-end md:col-span-3 print:hidden">
                       <AnimatedPrinter />                            
                    </div>
                </header>

                <section className="grid grid-cols-12 items-end gap-4">
                    <div className="col-span-12 grid content-start gap-4 md:col-span-9">
                        <table className="w-64 border-collapse text-center">
                            <thead>
                                <tr><th colSpan={2} className={cell}>Hasil Studi Semester</th></tr>
                                <tr>
                                    <th className={cell}>JML SKs</th>
                                    <th className={cell}>IPS</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td className={`${cell} text-center`}>{semester.jmlSks}</td>
                                    <td className={`${cell} text-center`}>{semester.ips.toFixed(2)}</td>
                                </tr>
                            </tbody>
                        </table>

                        <table className="w-92 border-collapse">
                            <thead>
                                <tr><th colSpan={3} className={cell}>Hasil Studi Kumulatif</th></tr>
                                <tr>
                                    <th className={`${cell} wrap-break-word`}>Kredit Diambil</th>
                                    <th className={`${cell} wrap-break-word`}>Kredit Diperoleh</th>
                                    <th className={cell}>IPK</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td className={`${cell} text-center`}>{semester.kreditDiambil}</td>
                                    <td className={`${cell} text-center`}>{semester.kreditDiperoleh}</td>
                                    <td className={`${cell} text-center`}>{semester.ipk.toFixed(2)}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="col-span-12 flex justify-end md:col-span-3 print:hidden ">
                        <div className="[&_img]:dark:brightness-0 [&_img]:dark:invert">
                        <HoverGifButton 
                            src="/analytic.gif"
                            stillSrc="/analytics.png"
                            alt={detailOpen ? "Tutup Detail" : "Detail"}
                            active={detailOpen}
                            onClick={() => setDetailOpen((open) => !open)}
                        />
                    </div>
                    </div>
                </section>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] table-fixed border-collapse">
                        <colgroup>
                            <col className="w-12" />
                            <col className="w-28" />
                            <col />
                            <col className="w-16" />
                            <col className="w-16" />
                            <col className="w-16" />
                            <col className="w-20" />
                            <col className="w-28" />
                            <col className="w-20" />
                        </colgroup>

                        <thead>
                            <tr>
                                {columns.map((c) => (
                                    <th key={c} className={`${cell} text-left font-semibold`}>{c}</th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {semester.courses.map((c, i) => (
                                <tr key={c.id}>
                                    <td className={cell}>{i + 1}</td>
                                    <td className={cell}>{c.id}</td>

                                    {detailOpen ? (
                                        <td className="border border-foreground p-0">
                                            <Link
                                                href={`${KHS_PATH}/${encodeURIComponent(c.id)}`}
                                                className="block w-full px-2 py-2 text-left hover:bg-accent/20"
                                            >
                                                {c.nama}
                                            </Link>
                                        </td>
                                    ) : (
                                        <td className={cell}>{c.nama}</td>
                                    )}

                                    <td className={cell}>{c.status}</td>
                                    <td className={cell}>{c.sks}</td>
                                    <td className={cell}>{c.huruf}</td>
                                    <td className={cell}>{nilaiAngka(c).toFixed(2)}</td>
                                    <td className={cell}>{bobotKualitas(c).toFixed(2)}</td>
                                    <td className={cell}>{c.ket}</td>
                                </tr>
                            ))}
                        </tbody>

                        <tfoot>
                            <tr>
                                {columns.map((c) => (
                                    <td key={c} className={`${cell} font-semibold`}>&nbsp;</td>
                                ))}
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
        </div>
    );
}