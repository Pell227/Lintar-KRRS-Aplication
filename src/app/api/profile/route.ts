import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Mahasiswa from "@/models/mahasiswa";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const nim = searchParams.get("nim");

  if (!nim) {
    return NextResponse.json({ error: "NIM wajib diisi" }, { status: 400 });
  }

  await connectDB();
  const mhs = await Mahasiswa.findOne({ NIM: nim }).lean();

  if (!mhs) {
    return NextResponse.json(
      { error: "Data tidak ditemukan" },
      { status: 404 },
    );
  }

  return NextResponse.json(mhs);
}
