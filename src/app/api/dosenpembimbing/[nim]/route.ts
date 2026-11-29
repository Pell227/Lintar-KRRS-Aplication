import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Dosen from "@/models/dosen";

const mappingDospem: Record<string, string> = {
    "535250154": "10301014",
    "535250158": "10301014",
    "535250161": "10301014",

    "535250166": "10301015",
    "535250167": "10301015",
    "535250168": "10301015",

    "535250171": "10805002",
    "535250175": "10805002",
    "535250177": "10805002",
    "535250187": "10805002",
};

export async function GET(
    request: Request,
    { params }: { params: Promise<{ nim: string }> },
) {
    try {
        await connectDB();

        const { nim } = await params;

        const idDosen = mappingDospem[nim];

        if (!idDosen) {
            return NextResponse.json(
                {
                    success: false,
                    message: "NIM tidak termasuk dalam mapping dosen pembimbing.",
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
                idDosen,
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
