import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [products, setProducts] = useState([]);
  const [rawXml, setRawXml] = useState(""); // para XML completo
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [tipoCarga, setTipoCarga] = useState("tipoJSON");
  const [sortType, setSortType] = useState("");
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(70);
  const [token, setToken] = useState(null);

  // Login automático
  useEffect(() => {
    const login = async () => {
      try {
        const response = await fetch("http://localhost:3000/auth/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": "claveApiKey1234",
          },
          body: JSON.stringify({ username: "admin", password: "contraseña" }),
        });
        if (!response.ok) throw new Error("Error al iniciar sesión");
        const data = await response.json();
        const jwt = data.data.token;
        setToken(jwt);
        localStorage.setItem("token", jwt);
      } catch (err) {
        console.error(err);
      }
    };
    login();
  }, []);

  // Traer productos cada vez que cambie tipoCarga, token, page o limit
  useEffect(() => {
    if (!token) return;

    const fetchProducts = async () => {
      try {
        const acceptHeader =
          tipoCarga === "tipoJSON" ? "application/json" : "application/xml";
        const response = await fetch(
          `http://localhost:3000/products?page=${page}&limit=${limit}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "x-api-key": "claveApiKey1234",
              Accept: acceptHeader,
            },
          }
        );
        if (!response.ok) throw new Error("Error al obtener productos");

        if (acceptHeader === "application/json") {
          const data = await response.json();
          setProducts(data.data);
          setRawXml("");
        } else {
          const text = await response.text();
          setRawXml(text);
          setProducts(parseXmlProducts(text));
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchProducts();
  }, [tipoCarga, token, page, limit]);

  // Parsear XML a array de objetos con name y price
  const parseXmlProducts = (xmlText) => {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, "text/xml");
  const items = Array.from(xmlDoc.getElementsByTagName("product"));
  return items.map((item) => ({
    id: item.getAttribute("id") || "",
    name: item.getAttribute("name") || "",
    price: Number(item.getAttribute("price")) || 0,
    raw: new XMLSerializer().serializeToString(item),
  }));
};


  // Ordenamiento
  const getSortedProducts = () => {
    if (!products) return [];
    const sorted = [...products];
    switch (sortType) {
      case "nameASC":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "nameDESC":
        sorted.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "priceASC":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "priceDESC":
        sorted.sort((a, b) => b.price - a.price);
        break;
      default:
        break;
    }
    return sorted;
  };

  const handleRowClick = (product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedProduct(null);
    setShowModal(false);
  };

  const totalPages = Math.ceil(totalProducts / limit);

  return (
    <section id="seccionPagina">
      {/* Filtros */}
      <section id="seccionFiltros">
        <select value={tipoCarga} onChange={(e) => setTipoCarga(e.target.value)}>
          <option value="tipoJSON">JSON</option>
          <option value="tipoXML">XML</option>
        </select>

        <select value={sortType} onChange={(e) => setSortType(e.target.value)}>
          <option value="">Ordenamiento...</option>
          <option value="nameASC">Nombre ascendente</option>
          <option value="nameDESC">Nombre descendente</option>
          <option value="priceASC">Precio ascendente</option>
          <option value="priceDESC">Precio descendente</option>
        </select>

        <select
          value={limit}
          onChange={(e) => {
            setLimit(Number(e.target.value));
            setPage(1);
          }}
        >
          <option value={6}>6 por página</option>
          <option value={12}>12 por página</option>
          <option value={24}>24 por página</option>
          <option value={48}>48 por página</option>
        </select>
      </section>

      {/* Productos */}
      <section id="seccionProductos">
        <h2>Productos</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            {getSortedProducts().map((product) => (
              <tr
                key={product.id}
                onClick={() => handleRowClick(product)}
                style={{ cursor: "pointer" }}
              >
                <td>{product.name}</td>
                <td>${product.price}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Paginación */}
        <div style={{ marginTop: "1rem" }}>
          <button onClick={() => setPage((p) => Math.max(p - 1, 1))} disabled={page === 1}>
            Anterior
          </button>
          <span style={{ margin: "0 1rem" }}>
            Página {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
            disabled={page === totalPages}
          >
            Siguiente
          </button>
        </div>
      </section>

      {/* Modal */}
      {showModal && selectedProduct && (
        <ProductModal
          product={selectedProduct}
          rawData={
            tipoCarga === "tipoJSON"
              ? JSON.stringify(selectedProduct, null, 2)
              : rawXml
          }
          onClose={closeModal}
        />
      )}
    </section>
  );
}

// Componente del Modal
const ProductModal = ({ product, rawData, onClose }) => {
  const [showRaw, setShowRaw] = useState(false);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button onClick={() => setShowRaw(!showRaw)}>
          {showRaw ? "Vista amigable" : "Raw"}
        </button>

        {showRaw ? (
          <pre>{rawData}</pre>
        ) : (
          <>
            <h3>{product.name}</h3>
            {Object.entries(product).map(
              ([key, value]) =>
                key !== "raw" && (
                  <p key={key}>
                    <strong>{key}:</strong> {value}
                  </p>
                )
            )}
          </>
        )}
        <button onClick={onClose}>Cerrar</button>
      </div>
    </div>
  );
};

export default App;
