import mongoose, { Schema, models, model } from "mongoose";

const KrrsMahasiswaSchema = new Schema(
    {
        nim: {
            type: String,
            required: true,
            trim: true,
        },

        semester: {
            type: String,
            required: true,
            trim: true,
        },

        mataKuliah: {
            type: [String],
            default: [],
        },

        status: {
            type: String,
            enum: ["draft", "tersimpan"],
            default: "draft",
        },
    },
    {
        timestamps: true,
        collection: "krrs_mahasiswa",
    }
);

// Satu NIM hanya boleh memiliki satu KRRS per semester
KrrsMahasiswaSchema.index(
    { nim: 1, semester: 1 },
    { unique: true }
);

const KrrsMahasiswa =
    models.KrrsMahasiswa ||
    model("KrrsMahasiswa", KrrsMahasiswaSchema);

export default KrrsMahasiswa;