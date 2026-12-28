import Inventory from "../models/Inventory.js";
import { v2 as cloudinary } from "cloudinary";

const uploadImageToCloudinary = async (file) => {
  if (!file) return null;

  if (file.path) {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: "inventory",
    });
    return result.secure_url;
  }

  if (file.buffer) {
    return await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "inventory" },
        (error, result) => {
          if (error) return reject(error);
          resolve(result.secure_url);
        }
      );
      stream.end(file.buffer);
    });
  }

  return null;
};

const extractUploadedFile = (req) => {
  if (req.file) return req.file;
  if (req.files) {
    if (Array.isArray(req.files) && req.files.length > 0) {
      return req.files[0];
    }
    if (typeof req.files === "object") {
      const keys = Object.keys(req.files);
      for (const key of keys) {
        if (Array.isArray(req.files[key]) && req.files[key].length > 0) {
          return req.files[key][0];
        }
      }
    }
  }
  return null;
};

const inventoryController = {};

// =====================================================
// OBTENER TODO EL INVENTARIO
// =====================================================
inventoryController.getInventory = async (req, res) => {
  try {
    const items = await Inventory.find().sort({ createdAt: -1 });
    return res.status(200).json(items);
  } catch (error) {
    console.error("Error al obtener el inventario:", error);
    return res.status(500).json({
      message: "Error al obtener el inventario",
      error: error.message,
    });
  }
};

// =====================================================
// OBTENER UN ELEMENTO POR ID
// =====================================================
inventoryController.getInventoryById = async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({
        message: "Elemento de inventario no encontrado",
      });
    }
    return res.status(200).json(item);
  } catch (error) {
    console.error("Error al obtener el elemento:", error);
    return res.status(500).json({
      message: "Error al obtener el elemento",
      error: error.message,
    });
  }
};

// =====================================================
// CREAR INVENTARIO
// =====================================================
inventoryController.createInventory = async (req, res) => {
  try {
    const body = { ...req.body };
    const uploadedFile = extractUploadedFile(req);

    let imagenUrl = "";
    let images = [];

    if (uploadedFile) {
      const url = await uploadImageToCloudinary(uploadedFile);
      if (url) {
        imagenUrl = url;
        images = [url];
      }
    }

    const newItem = new Inventory({
      nombreMaquinaria: body.nombreMaquinaria?.trim() || "",
      numeroContenedor: body.numeroContenedor?.trim() || "",
      fechaCompra:
        body.fechaCompra && body.fechaCompra !== "" && body.fechaCompra !== "null"
          ? body.fechaCompra
          : null,
      descripcion: body.descripcion?.trim() || "",
      observaciones: body.observaciones?.trim() || "",

      costoMaquinaria: Number(body.costoMaquinaria) || 0,

      // Nuevos campos en orden
      costoTransporteOrigen: Number(body.costoTransporteOrigen) || 0,
      costoTransporteMaritimo: Number(body.costoTransporteMaritimo) || 0,
      impuestosTramitesAduaneros: Number(body.impuestosTramitesAduaneros) || 0,
      costosTramitesAduaneros: Number(body.costosTramitesAduaneros) || 0,
      transporteLocal: Number(body.transporteLocal) || 0,
      costoDescargaDestinoFinal: Number(body.costoDescargaDestinoFinal) || 0,

      impuestoPagado: Number(body.impuestoPagado) || 0,
      costoTransporte: Number(body.costoTransporte) || 0,
      precioFinal: Number(body.precioFinal) || 0,

      imagenUrl,
      images,
      status: body.status || "disponible",
    });

    const saved = await newItem.save();
    return res.status(201).json(saved);
  } catch (error) {
    console.error("Error al crear inventario:", error);
    return res.status(500).json({
      message: "Error al crear la maquinaria",
      error: error.message,
    });
  }
};

// =====================================================
// ACTUALIZAR INVENTARIO
// =====================================================
inventoryController.updateInventory = async (req, res) => {
  const { id } = req.params;
  const updates = { ...req.body };

  try {
    const item = await Inventory.findById(id);

    if (!item) {
      return res.status(404).json({
        message: "Elemento de inventario no encontrado",
      });
    }

    // CAMPOS NUMÉRICOS
    if (updates.costoMaquinaria !== undefined) {
      item.costoMaquinaria = Number(updates.costoMaquinaria) || 0;
    }

    // Nuevos campos en orden
    if (updates.costoTransporteOrigen !== undefined) {
      item.costoTransporteOrigen = Number(updates.costoTransporteOrigen) || 0;
    }
    if (updates.costoTransporteMaritimo !== undefined) {
      item.costoTransporteMaritimo = Number(updates.costoTransporteMaritimo) || 0;
    }
    if (updates.impuestosTramitesAduaneros !== undefined) {
      item.impuestosTramitesAduaneros = Number(updates.impuestosTramitesAduaneros) || 0;
    }
    if (updates.costosTramitesAduaneros !== undefined) {
      item.costosTramitesAduaneros = Number(updates.costosTramitesAduaneros) || 0;
    }
    if (updates.transporteLocal !== undefined) {
      item.transporteLocal = Number(updates.transporteLocal) || 0;
    }
    if (updates.costoDescargaDestinoFinal !== undefined) {
      item.costoDescargaDestinoFinal = Number(updates.costoDescargaDestinoFinal) || 0;
    }

    if (updates.impuestoPagado !== undefined) {
      item.impuestoPagado = Number(updates.impuestoPagado) || 0;
    }
    if (updates.costoTransporte !== undefined) {
      item.costoTransporte = Number(updates.costoTransporte) || 0;
    }
    if (updates.precioFinal !== undefined) {
      item.precioFinal = Number(updates.precioFinal) || 0;
    }

    // CAMPOS DE TEXTO Y FECHA (Opcional)
    if (updates.nombreMaquinaria !== undefined) {
      item.nombreMaquinaria = updates.nombreMaquinaria.trim();
    }
    if (updates.numeroContenedor !== undefined) {
      item.numeroContenedor = updates.numeroContenedor.trim();
    }
    if (updates.fechaCompra !== undefined) {
      item.fechaCompra =
        updates.fechaCompra && updates.fechaCompra !== "" && updates.fechaCompra !== "null"
          ? updates.fechaCompra
          : null;
    }
    if (updates.descripcion !== undefined) {
      item.descripcion = updates.descripcion.trim();
    }
    if (updates.observaciones !== undefined) {
      item.observaciones = updates.observaciones.trim();
    }
    if (updates.status !== undefined) {
      item.status = updates.status;
    }

    // IMAGEN ÚNICA
    const uploadedFile = extractUploadedFile(req);

    if (uploadedFile) {
      const uploadedUrl = await uploadImageToCloudinary(uploadedFile);
      if (uploadedUrl) {
        item.imagenUrl = uploadedUrl;
        item.images = [uploadedUrl];
      }
    } else if (updates.imagenUrl !== undefined) {
      const cleanUrl = String(updates.imagenUrl).trim();
      item.imagenUrl = cleanUrl;
      item.images = cleanUrl ? [cleanUrl] : [];
    } else if (updates.existingImages !== undefined) {
      try {
        const parsed =
          typeof updates.existingImages === "string"
            ? JSON.parse(updates.existingImages)
            : updates.existingImages;
        const validList = Array.isArray(parsed) ? parsed : [];
        item.imagenUrl = validList.length > 0 ? validList[0] : "";
        item.images = validList;
      } catch (e) {
        item.imagenUrl = "";
        item.images = [];
      }
    }

    const updatedInventory = await item.save();
    return res.status(200).json(updatedInventory);
  } catch (error) {
    console.error("Error al actualizar el inventario:", error);
    return res.status(500).json({
      message: "Error al actualizar el inventario",
      error: error.message,
    });
  }
};

// =====================================================
// ELIMINAR INVENTARIO
// =====================================================
inventoryController.deleteInventory = async (req, res) => {
  try {
    const deleted = await Inventory.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        message: "Elemento de inventario no encontrado",
      });
    }
    return res.status(200).json({ message: "Elemento eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar inventario:", error);
    return res.status(500).json({
      message: "Error al eliminar el inventario",
      error: error.message,
    });
  }
};

export default inventoryController;
