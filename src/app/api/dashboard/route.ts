import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Akademik from "@/models/akademik";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const nim = searchParams.get("nim");

  if (!nim) {
    return NextResponse.json({ error: "NIM wajib diisi" }, { status: 400 });
  }

  await connectDB();

  const dataAkademik = await Akademik.findOne({ NIM: nim }).lean();

  const db = mongoose.connection.db;
  const krrsList = await db!
    .collection("krrs_mahasiswa")
    .find({ NIM: nim })
    .toArray();

  return NextResponse.json({
    akademik: {
      ipk: dataAkademik?.ipk ?? 0,
      ips: dataAkademik?.ips ?? 0,
      sks: dataAkademik?.sks ?? 0,
      kehadiran: dataAkademik?.kehadiran ?? 0,
    },
    jadwal: krrsList,
  });
}
