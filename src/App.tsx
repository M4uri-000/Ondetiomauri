

import { Routes, Route, Navigate, Outlet } from "react-router";

import Home from "./pages/Home";
import Products from "./pages/Products";
import RepeatPurchases from "./pages/RepeatPurchases";
import Cart from "./pages/Cart";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Payment from "./pages/Payment";
import DetallePedido from "./pages/RequestedDetails";

import Header from "./components/Header";

import fondo from "./assets/images/fondo.png";

import RutaProtegida from "./components/RutaProtegida";
import Admin from "./pages/Admin";

// Layout con header y fondo de patrón
function LayoutConHeader() {
  return (
    <div
      className="min-h-screen"
      style={{
        backgroundImage: `url(${fondo})`,
        backgroundSize: "480px auto",
      }}
    >
      <Header />
      <Outlet />
    </div>
  );
}

function App() {
  return (
    <Routes>
      {/* Páginas públicas con header */}
      <Route element={<LayoutConHeader />}>
        <Route path="/" element={<Home />} />
        <Route path="/productos" element={<Products />} />
        <Route path="/carrito" element={<Cart />} />

        {/* Páginas que requieren iniciar sesión */}
        <Route element={<RutaProtegida />}>
          <Route
            path="/repetir-compras"
            element={<RepeatPurchases />}
          />

          <Route
            path="/pago"
            element={<Payment />}
          />

          {/* Detalles de un pedido específico */}
          <Route
            path="/pedido/:id"
            element={<DetallePedido />}
          />
        </Route>
      </Route>

      {/* Administrador sin header de la tienda */}
      <Route element={<RutaProtegida rol="admin" />}>
        <Route path="/admin" element={<Admin />} />
      </Route>

      {/* Páginas sin header */}
      <Route path="/iniciar-sesion" element={<Login />} />
      <Route path="/crear-cuenta" element={<Register />} />

      {/* Ruta no encontrada */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default App;


