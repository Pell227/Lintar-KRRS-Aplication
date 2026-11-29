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

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { NIM, ...updateData } = body;

    if (!NIM) {
      return NextResponse.json({ error: "NIM wajib diisi" }, { status: 400 });
    }

    await connectDB();
    const updated = await Mahasiswa.findOneAndUpdate(
      { NIM },
      { $set: updateData },
      { new: true },
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { error: "Data mahasiswa tidak ditemukan" },
        { status: 404 },
      );
    }

    return NextResponse.json(updated);
  } catch (err) {
    console.error("Gagal update profile:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan perubahan" },
      { status: 500 },
    );
  }
}
