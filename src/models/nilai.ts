import mongoose from "mongoose";

const nilaiSchema = new mongoose.Schema(
  {
    nim: { type: String, required: true },
    kode: { type: String, required: true, trim: true },
    TahunAjaran: { type: String, required: true, trim: true },
    Semester: { type: String, required: true, enum: ["Ganjil", "Genap"] },
    Status: { type: String, default: "B", trim: true },
    Tugas: { type: Number, required: true },
    UTS: { type: Number, required: true },
    UAS: { type: Number, required: true },
    Huruf: { type: String, trim: true },
    Ket: { type: String, trim: true },
  },
  { timestamps: true, collection: "nilai" },
);

nilaiSchema.index(
  { NIM: 1, TahunAjaran: 1, Semester: 1, KodeMK: 1 },
  { unique: true },
);

export default mongoose.models.Nilai || mongoose.model("Nilai", nilaiSchema);
