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

        const krrs = await Krrs.findOne({ nim })
            .select("-__v")
            .lean();

        return NextResponse.json({
            success: true,
            data: krrs,
        });
    } catch (error) {
        console.error("Gagal mengambil data KRRS:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Gagal mengambil data KRRS",
            },
            { status: 500 }
        );
    }
}

export async function POST(req: Request) {
    try {
        await connectDB();

        const body = await req.json();

        const { nim, mataKuliah, semester } = body;

        if (!nim || !Array.isArray(mataKuliah)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "NIM dan daftar mata kuliah wajib diisi",
                },
                { status: 400 }
            );
        }

        const uniqueMataKuliah = [...new Set(mataKuliah)];

        const courses = await Matakuliah.find({
            kode: { $in: uniqueMataKuliah },
        }).select("kode sks");

        if (courses.length !== uniqueMataKuliah.length) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Terdapat kode mata kuliah yang tidak valid",
                },
                { status: 400 }
            );
        }

        const totalSKS = courses.reduce(
            (total, course) => total + course.sks,
            0
        );

        if (totalSKS < 20 || totalSKS > 24) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Total SKS harus berada antara 20 dan 24 SKS",
                },
                { status: 400 }
            );
        }

        const savedKrrs = await Krrs.findOneAndUpdate(
            { nim },
            {
                $set: {
                    nim,
                    mataKuliah: uniqueMataKuliah,
                    semester: semester || "Ganjil 2026/2027",
                    status: "submitted",
                },
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
            }
        ).select("-__v");

        return NextResponse.json(
            {
                success: true,
                message: "KRRS berhasil disimpan",
                data: savedKrrs,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Gagal menyimpan KRRS:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Gagal menyimpan KRRS",
            },
            { status: 500 }
        );
    }
}
