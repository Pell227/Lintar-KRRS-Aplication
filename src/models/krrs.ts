import mongoose, { Schema, models, model } from "mongoose";

const KrrsSchema = new Schema(
    {
        nim: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },

        mataKuliah: {
            type: [String],
            required: true,
            default: [],
        },

        semester: {
            type: String,
            required: true,
            default: "Ganjil 2026/2027",
        },

        status: {
            type: String,
            enum: ["draft", "submitted"],
            default: "draft",
        },
    },
    {
        timestamps: true,
        collection: "krrs_mahasiswa",
    }
);

const Krrs = models.Krrs || model("Krrs", KrrsSchema);

export default Krrs;
