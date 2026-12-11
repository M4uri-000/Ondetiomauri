import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { CartProvider } from "./store/CartContext"; 
import { AuthProvider } from "./store/AuthContext";
import { PedidosProvider } from "./store/PedidosContext";

import App from "./App";
import "./index.css";


createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <PedidosProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </PedidosProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
