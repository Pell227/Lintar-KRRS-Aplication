import mongoose, { Schema, models, model } from "mongoose";

const MappingDospemSchema = new Schema(
    {
        nimAwal: {
            type: String,
            required: true,
            trim: true,
        },
        nimAkhir: {
            type: String,
            required: true,
            trim: true,
        },
        idDosen: {
            type: String,
            required: true,
            trim: true,
        },
        aktif: {
            type: Boolean,
            default: true,
        },
    },
    {
        collection: "mappingdospem",
        timestamps: true,
    },
);

const MappingDospem =
    models.MappingDospem || model("MappingDospem", MappingDospemSchema);

export default MappingDospem;