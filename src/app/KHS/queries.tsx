import connectDB from "@/lib/mongodb";
import Nilai from "@/models/nilai";
import krrs from "@/models/matakuliah";
import { buildSemesters, type NilaiRow, type Semester } from "./data/dataKHS";

type Mk = { kode: string; nama: string; sks: number};

export async function getSemesters(nim: string): Promise<Semester[]> {
    await connectDB();

    const rows = await Nilai.find({ NIM: nim }).lean<NilaiRow[]>();

    const kodes = [...new Set(rows.map((r) => (r.KodeMK ?? "").trim()))];
    const mk = await krrs.find({ kode: { $in: kodes } }).lean<Mk[]>();
    const byKode = new Map(mk.map((m) => [m.kode.trim(), m]));

    const merged = rows.map((r) => {
        const m = byKode.get((r.KodeMK ?? "").trim());
        return {
            ...r,
            NamaMK: m?.nama ?? r.KodeMK, // falls back to the code if not found
            SKS: m?.sks ?? 0,
        };
    });

    return buildSemesters(merged);
}
