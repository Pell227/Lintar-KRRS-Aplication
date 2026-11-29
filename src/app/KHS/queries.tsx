import connectDB from "@/lib/mongodb";
import Nilai from "@/models/nilai";
import Matakuliah from "@/models/matakuliah";
import Akademik from "@/models/akademik";
import {
  buildSemesters,
  type AkademikOverride,
  type NilaiRow,
  type Semester,
} from "./data/dataKHS";

type NilaiDoc = {
  nim: string;
  kode: string;
  TahunAjaran: string;
  Semester: "Ganjil" | "Genap";
  Status?: string;
  Tugas: number;
  UTS: number;
  UAS: number;
  Huruf?: string;
  Ket?: string;
};

type Mk = { kode: string; nama: string; sks: number };

export async function getSemesters(nim: string): Promise<Semester[]> {
  await connectDB();

  const docs = await Nilai.find({ nim: nim.trim() }).lean<NilaiDoc[]>();

  const kodes = [...new Set(docs.map((d) => (d.kode ?? "").trim()))];
  const mk = await Matakuliah.find({ kode: { $in: kodes } }).lean<Mk[]>();
  const byKode = new Map(mk.map((m) => [m.kode.trim(), m]));

  const rows: NilaiRow[] = docs.map((d) => {
    const kode = (d.kode ?? "").trim();
    const m = byKode.get(kode);
    return {
      TahunAjaran: d.TahunAjaran,
      Semester: d.Semester,
      KodeMK: kode,
      NamaMK: m?.nama ?? kode,
      SKS: m?.sks ?? 0,
      Status: d.Status,
      Tugas: d.Tugas,
      UTS: d.UTS,
      UAS: d.UAS,
      Huruf: d.Huruf,
      Ket: d.Ket,
    };
  });

  const akademik = await Akademik.findOne({
    NIM: nim.trim(),
  }).lean<AkademikOverride>();

  return buildSemesters(rows, akademik);
}
