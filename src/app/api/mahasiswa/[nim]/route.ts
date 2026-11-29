import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Mahasiswa from "@/models/mahasiswa";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ nim: string }> },
) {
    try {
        await connectDB();

        const { nim } = await params;

        const mahasiswa = await Mahasiswa.findOne({ NIM: nim })
            .select("-__v")
            .lean();

        if (!mahasiswa) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Mahasiswa tidak ditemukan",
                },
                { status: 404 },
            );
        }

        return NextResponse.json({
            success: true,
            data: mahasiswa,
        });
    } catch (error) {
        console.error("Gagal mengambil data mahasiswa:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Gagal mengambil data mahasiswa",
            },
            { status: 500 },
        );
    }
}