import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Mahasiswa from "@/models/mahasiswa";
import Akademik from "@/models/akademik";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const nim = searchParams.get("nim");

    if (!nim) {
      return NextResponse.json(
        { error: "NIM wajib diisi" },
        { status: 400 },
      );
    }

    await connectDB();

    const mhs = await Mahasiswa.findOne({ NIM: nim }).lean();

    if (!mhs) {
      return NextResponse.json(
        { error: "Data tidak ditemukan" },
        { status: 404 },
      );
    }

    const akademik = await Akademik.findOne({ NIM: nim })
      .select("ipk ips sks kehadiran")
      .lean();

    return NextResponse.json({
      ...mhs,
      ipk: akademik?.ipk ?? 0,
      ips: akademik?.ips ?? 0,
      sks: akademik?.sks ?? 0,
      kehadiran: akademik?.kehadiran ?? 0,
    });
  } catch (err) {
    console.error("Gagal mengambil profile:", err);

    return NextResponse.json(
      { error: "Gagal mengambil data profile" },
      { status: 500 },
    );
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { NIM, ...updateData } = body;

    if (!NIM) {
      return NextResponse.json(
        { error: "NIM wajib diisi" },
        { status: 400 },
      );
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
