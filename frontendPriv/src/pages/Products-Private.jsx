import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Titulo from "../components/Componte-hook/Titulos";
import SubTitulo from "../components/Componte-hook/SubTitulo";
import Sidebar from "../components/Sidebar/Sidebar";
import Topbar from "../components/TopBar/TopBar";
import EditProduct from "../hooks/Unified/EditProduct";
import { useDataProduct } from "../hooks/Unified/UseDataProduct";

import "../styles/PaginaProduct.css";

const API_URL = "https://tractorimport.onrender.com/api/products";

const Products = () => {
  const navigate = useNavigate();
  const {
    products: inventory,
    deleteProduct: deleteInventory,
    fetchProducts: fetchInventory,
  } = useDataProduct();

  // Estado local para asegurar refresco inmediato sin caché (304)
  const [localInventory, setLocalInventory] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingProductId, setEditingProductId] = useState(null);

  // Estados para el Modal Lightbox con Zoom y Pan (Arrastre)
  const [selectedImageModal, setSelectedImageModal] = useState(null);
  const [zoomScale, setZoomScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Sincronizar cuando cambie el inventario del hook
  useEffect(() => {
    if (Array.isArray(inventory)) {
      setLocalInventory(inventory);
    }
  }, [inventory]);

  // Refresco sin caché (evita que otros navegadores muestren respuestas 304 viejas)
  const handleRefreshProducts = useCallback(
    async (updatedItem) => {
      // Si EditProduct envía el registro recién actualizado, lo aplicamos al instante
      if (updatedItem && updatedItem._id) {
        setLocalInventory((prev) =>
          prev.map((item) => (item._id === updatedItem._id ? updatedItem : item))
        );
      }

      try {
        const res = await fetch(`${API_URL}?t=${Date.now()}`, {
          credentials: "include",
          cache: "no-store",
          headers: {
            "Cache-Control": "no-cache",
            Pragma: "no-cache",
          },
        });
        if (res.ok) {
          const freshData = await res.json();
          if (Array.isArray(freshData)) {
            setLocalInventory(freshData);
          }
        }
      } catch (err) {
        console.error("Error al refrescar el inventario:", err);
      }

      if (typeof fetchInventory === "function") {
        fetchInventory();
      }
    },
    [fetchInventory]
  );

  // Función para formatear números a moneda con comas (Ej. 13500 -> "13,500.00")
  const formatCurrency = (amount) => {
    const num = Number(amount) || 0;
    return num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // Abrir imagen en modal y reiniciar controles de zoom
  const handleOpenImageModal = (src) => {
    setSelectedImageModal(src);
    setZoomScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleCloseImageModal = () => {
    setSelectedImageModal(null);
    setZoomScale(1);
    setPosition({ x: 0, y: 0 });
  };

  // Controles de Zoom
  const handleZoomIn = () => setZoomScale((prev) => Math.min(prev + 0.3, 4));
  const handleZoomOut = () => setZoomScale((prev) => Math.max(prev - 0.3, 1));
  const handleResetZoom = () => {
    setZoomScale(1);
    setPosition({ x: 0, y: 0 });
  };

  // Zoom con la rueda del ratón
  const handleWheelZoom = (e) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      setZoomScale((prev) => Math.min(prev + 0.2, 4));
    } else {
      setZoomScale((prev) => {
        const newScale = Math.max(prev - 0.2, 1);
        if (newScale === 1) setPosition({ x: 0, y: 0 });
        return newScale;
      });
    }
  };

  // Lógica para arrastrar la imagen (Pan) cuando tiene zoom
  const handleMouseDown = (e) => {
    if (zoomScale > 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging && zoomScale > 1) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  // Lógica de filtrado por búsqueda
  const filteredInventory = localInventory.filter((item) => {
    const term = searchTerm.toLowerCase();
    const matchesName = item.nombreMaquinaria?.toLowerCase().includes(term);
    const matchesContainer = item.numeroContenedor?.toLowerCase().includes(term);
    return matchesName || matchesContainer;
  });

  const handleDelete = async (id, nombre) => {
    const result = await Swal.fire({
      title: `¿Eliminar ${nombre || "esta maquinaria"}?`,
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#1C4024",
      cancelButtonColor: "#aaa",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      try {
        await deleteInventory(id);
        setLocalInventory((prev) => prev.filter((item) => item._id !== id));
        await handleRefreshProducts();

        Swal.fire({
          icon: "success",
          title: "Maquinaria eliminada",
          text: "El registro fue eliminado correctamente del inventario.",
          confirmButtonColor: "#4C8F3F",
          timer: 1500,
          showConfirmButton: false,
        });
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "No se pudo eliminar la maquinaria.",
          confirmButtonColor: "#1C4024",
        });
      }
    }
  };

  return (
    <div className="dashboard-container">
      <Sidebar />
      <div className="main-content">
        <div className="topbar-wrapper">
          <Topbar />
        </div>

        <div className="products-container">
          <div className="products-header">
            <Titulo>Inventario de Maquinaria</Titulo>
            <SubTitulo>Administra la maquinaria y tractores importados</SubTitulo>
          </div>

          {/* Barra de acciones: Botón Agregar Maquinaria y Búsqueda */}
          <div
            className="product-top-actions"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "16px",
              marginBottom: "20px",
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              onClick={() => navigate("/AddProduct")}
              style={{
                backgroundColor: "#1C4024",
                color: "#ffffff",
                border: "none",
                padding: "10px 20px",
                borderRadius: "8px",
                fontSize: "0.95rem",
                fontWeight: "600",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                boxShadow: "0 2px 6px rgba(28, 64, 36, 0.2)",
                transition: "background-color 0.2s ease, transform 0.1s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#2d5e38")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#1C4024")}
            >
              <span style={{ fontSize: "1.2rem", lineHeight: 0 }}>+</span> Agregar Maquinaria
            </button>

            <div className="product-search-wrapper" style={{ flex: 1, minWidth: "260px" }}>
              <input
                type="text"
                className="product-search-input"
                placeholder="Buscar por maquinaria o # contenedor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Lista de Maquinaria */}
          <div className="products-list">
            {filteredInventory.length === 0 ? (
              <div className="no-products-message">
                <p>No hay maquinaria registrada en el inventario.</p>
              </div>
            ) : (
              filteredInventory.map((item) => {
                const fechaFormateada = item.fechaCompra
                  ? new Date(item.fechaCompra).toLocaleDateString("es-SV", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })
                  : "No especificada";

                const valorPrecioFinal = item.precioFinal ?? item.price ?? 0;
                const singleImgSrc =
                  Array.isArray(item.images) && item.images.length > 0
                    ? item.images[0]
                    : item.imagenUrl || null;

                return (
                  <div key={item._id} className="product-card">
                    <div className="product-card-header">
                      <h3 className="product-title">
                        {item.nombreMaquinaria || "Maquinaria sin nombre"}
                      </h3>
                      <span className="product-date-badge">Compra: {fechaFormateada}</span>
                    </div>

                    <div className="product-card-body">
                      {/* Imagen Individual de la Maquinaria */}
                      <div
                        className="product-image-section"
                        onClick={(e) => {
                          if (e.target.tagName === "IMG" && e.target.src) {
                            handleOpenImageModal(e.target.src);
                          }
                        }}
                        style={{ cursor: singleImgSrc ? "pointer" : "default" }}
                        title={
                          singleImgSrc ? "Haz clic para ver la imagen en grande" : "Sin imagen"
                        }
                      >
                        {singleImgSrc ? (
                          <img
                            src={singleImgSrc}
                            alt={item.nombreMaquinaria || "Imagen de maquinaria"}
                            style={{
                              width: "100%",
                              height: "220px",
                              objectFit: "cover",
                              borderRadius: "8px",
                            }}
                          />
                        ) : (
                          <p className="no-image">Sin imagen disponible</p>
                        )}
                      </div>

                      {/* Detalles */}
                      <div className="product-details-section">
                        <p>
                          <strong>Serie:</strong> {item.numeroContenedor || "Sin numero de serie"}
                        </p>
                        <p>
                          <strong>Descripción:</strong>{" "}
                          {item.descripcion || "Sin descripción disponible."}
                        </p>
                      </div>

                      {/* Desglose Financiero */}
                      <div className="product-financial-section">
                        <div className="financial-row">
                          <span>Costo Maquinaria:</span>
                          <strong>${formatCurrency(item.costoMaquinaria)}</strong>
                        </div>
                        <div className="financial-row">
                          <span>Costo Transporte Origen:</span>
                          <strong>${formatCurrency(item.costoTransporteOrigen)}</strong>
                        </div>
                        <div className="financial-row">
                          <span>Costo Transporte Marítimo:</span>
                          <strong>${formatCurrency(item.costoTransporteMaritimo)}</strong>
                        </div>
                        <div className="financial-row">
                          <span>Impuestos Trámites Aduaneros:</span>
                          <strong>${formatCurrency(item.impuestosTramitesAduaneros)}</strong>
                        </div>
                        <div className="financial-row">
                          <span>Costos Trámites Aduaneros:</span>
                          <strong>${formatCurrency(item.costosTramitesAduaneros)}</strong>
                        </div>
                        <div className="financial-row">
                          <span>Transporte Local:</span>
                          <strong>${formatCurrency(item.transporteLocal)}</strong>
                        </div>
                        <div className="financial-row">
                          <span>Costo de Descarga Destino Final:</span>
                          <strong>${formatCurrency(item.costoDescargaDestinoFinal)}</strong>
                        </div>
                        <div className="financial-row total">
                          <span>Precio Final:</span>
                          <span>${formatCurrency(valorPrecioFinal)}</span>
                        </div>
                      </div>
                    </div>

                    {item.observaciones && (
                      <div className="product-observaciones">
                        <strong>Observaciones:</strong> {item.observaciones}
                      </div>
                    )}

                    <div className="product-actions">
                      <button
                        type="button"
                        onClick={() => setEditingProductId(item._id)}
                        style={{
                          backgroundColor: "#4C8F3F",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "6px",
                          padding: "8px 16px",
                          fontWeight: "600",
                          cursor: "pointer",
                        }}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id, item.nombreMaquinaria)}
                        style={{
                          backgroundColor: "#dc3545",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "6px",
                          padding: "8px 16px",
                          fontWeight: "600",
                          cursor: "pointer",
                        }}
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Modal de Edición */}
      {editingProductId && (
        <EditProduct
          productId={editingProductId}
          onClose={() => {
            setEditingProductId(null);
            handleRefreshProducts();
          }}
          refreshProducts={handleRefreshProducts}
        />
      )}

      {/* Lightbox Modal con Zoom Dinámico */}
      {selectedImageModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0, 0, 0, 0.9)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 99999,
            overflow: "hidden",
            backdropFilter: "blur(5px)",
          }}
          onClick={handleCloseImageModal}
        >
          {/* Panel Flotante de Botones de Control */}
          <div
            style={{
              position: "absolute",
              top: "20px",
              right: "20px",
              display: "flex",
              gap: "10px",
              zIndex: 100001,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleZoomIn}
              style={{
                backgroundColor: "#1C4024",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                padding: "8px 14px",
                fontSize: "1rem",
                fontWeight: "bold",
                cursor: "pointer",
              }}
              title="Acercar (+)"
            >
              +
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              style={{
                backgroundColor: "#1C4024",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                padding: "8px 14px",
                fontSize: "1rem",
                fontWeight: "bold",
                cursor: "pointer",
              }}
              title="Alejar (-)"
            >
              -
            </button>
            <button
              type="button"
              onClick={handleResetZoom}
              style={{
                backgroundColor: "#334155",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                padding: "8px 12px",
                fontSize: "0.85rem",
                fontWeight: "bold",
                cursor: "pointer",
              }}
              title="Restablecer vista"
            >
              {Math.round(zoomScale * 100)}%
            </button>
            <button
              type="button"
              onClick={handleCloseImageModal}
              style={{
                backgroundColor: "#164a09",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                padding: "8px 14px",
                fontSize: "1.1rem",
                fontWeight: "bold",
                cursor: "pointer",
              }}
              title="Cerrar (Esc)"
            >
              ×
            </button>
          </div>

          {/* Contenedor Interactivo con Zoom y Arrastre */}
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              cursor: zoomScale > 1 ? (isDragging ? "grabbing" : "grab") : "default",
            }}
            onClick={(e) => e.stopPropagation()}
            onWheel={handleWheelZoom}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <img
              src={selectedImageModal}
              alt="Maquinaria ampliada"
              style={{
                maxWidth: "85vw",
                maxHeight: "85vh",
                objectFit: "contain",
                borderRadius: "8px",
                transition: isDragging ? "none" : "transform 0.15s ease-out",
                transform: `translate(${position.x}px, ${position.y}px) scale(${zoomScale})`,
                userSelect: "none",
                boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
