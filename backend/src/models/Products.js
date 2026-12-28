import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema(
  {
    nombreMaquinaria: {
      type: String,
      required: true,
      trim: true,
    },
    descripcion: {
      type: String,
      default: "",
      trim: true,
    },
    numeroContenedor: {
      type: String,
      default: "",
      trim: true,
    },
    fechaCompra: {
      type: Date,
      required: false,
      default: null,
    },
    costoMaquinaria: {
      type: Number,
      default: 0,
    },
    // Nuevos campos en orden
    costoTransporteOrigen: {
      type: Number,
      default: 0,
    },
    costoTransporteMaritimo: {
      type: Number,
      default: 0,
    },
    impuestosTramitesAduaneros: {
      type: Number,
      default: 0,
    },
    costosTramitesAduaneros: {
      type: Number,
      default: 0,
    },
    transporteLocal: {
      type: Number,
      default: 0,
    },
    costoDescargaDestinoFinal: {
      type: Number,
      default: 0,
    },
    // Campos existentes (se mantienen por compatibilidad)
    impuestoPagado: {
      type: Number,
      default: 0,
    },
    costoTransporte: {
      type: Number,
      default: 0,
    },
    precioFinal: {
      type: Number,
      default: 0,
    },
    observaciones: {
      type: String,
      default: "",
      trim: true,
    },
    imagenUrl: {
      type: String,
      default: "",
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      default: "disponible",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Inventory", inventorySchema);
