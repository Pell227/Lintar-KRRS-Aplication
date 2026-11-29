import mongoose from "mongoose";

const mappingMahasiswaSchema = new mongoose.Schema(
  {
    nim: { type: String, required: true, unique: true, trim: true },

    kelas: { type: String, required: true, trim: true },

    idDospem: { type: String, default: "", trim: true },

    matakuliahPilihan: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

export default mongoose.models.MappingMahasiswa ||
  mongoose.model(
    "MappingMahasiswa",
    mappingMahasiswaSchema,
    "mappingmahasiswa",
  );
