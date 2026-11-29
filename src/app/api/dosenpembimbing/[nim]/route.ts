import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Dosen from "@/models/dosen";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ nim: string }> },
) {
    try {
        await connectDB();

        const { nim } = await params;

        let idDosen = "";

        const nomorNIM = Number(nim);

        if (nomorNIM >= 535250154 && nomorNIM <= 535250166) {
            idDosen = "10301014";
        } else if (nomorNIM >= 535250167 && nomorNIM <= 535250171) {
            idDosen = "10301015";
        } else if (nomorNIM >= 535250175 && nomorNIM <= 535250187) {
            idDosen = "10805002"; 
        } else {
            return NextResponse.json(
                {
                    success: false,
                    message: "NIM tidak termasuk dalam rentang mapping dosen.",
                },
                { status: 404 },
            );
        }

        const dosen = await Dosen.findOne({
            idDosen,
            aktif: true,
        })
            .select("-__v")
            .lean();

        if (!dosen) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Dosen pembimbing tidak ditemukan.",
                },
                { status: 404 },
            );
        }

        return NextResponse.json({
            success: true,
            data: {
                nim,
                dosen,
            },
        });
    } catch (error) {
        console.error("Gagal mengambil dosen pembimbing:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Gagal mengambil dosen pembimbing.",
            },
            { status: 500 },
        );
    }
}