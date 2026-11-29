import mongoose, { Schema, models } from "mongoose";

const AkademikSchema = new Schema(
  {
    NIM: { type: String, required: true, unique: true, index: true },
    ipk: { type: Number, default: 0 },
    ips: { type: Number, default: 0 },
    sks: { type: Number, default: 0 },
    kehadiran: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const Akademik =
  models.Akademik || mongoose.model("Akademik", AkademikSchema, "akademik");

export default Akademik;
