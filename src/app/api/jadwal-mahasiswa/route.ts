import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Krrs from "@/models/krrs";
import Matakuliah from "@/models/matakuliah";

export async function GET(req: Request) {
    try {
        await connectDB();

        const nim = new URL(req.url).searchParams.get("nim");

        if (!nim) {
            return NextResponse.json(
                {
                    success: false,
                    message: "NIM wajib diisi",
                },
                { status: 400 }
            );
        }

        const krrs = await Krrs.findOne({ nim }).lean();

        if (!krrs || !krrs.mataKuliah || krrs.mataKuliah.length === 0) {
            return NextResponse.json({
                success: true,
                message: "Mahasiswa belum memiliki KRRS",
                data: [],
            });
        }

        const kodeMataKuliah = krrs.mataKuliah;

        const jadwal = await Matakuliah.find({
            kode: { $in: kodeMataKuliah },
        }).lean();

        return NextResponse.json({
            success: true,
            message: "Jadwal mahasiswa berhasil diambil",
            data: jadwal,
        });
    } catch (error) {
        console.error("Gagal mengambil jadwal mahasiswa:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Gagal mengambil jadwal mahasiswa",
            },
            { status: 500 }
        );
    }
}