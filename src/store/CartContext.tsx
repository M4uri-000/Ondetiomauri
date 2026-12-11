import { createContext, useContext, useState, type ReactNode } from "react";
import type { CartItem, Product } from "../types";

interface CartContextType {
  items: CartItem[];
  agregar: (producto: Product, cantidad?: number) => void;
  cambiarCantidad: (id: number, delta: number) => void;
  eliminar: (id: number) => void;
  vaciar: () => void;
  totalProductos: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const agregar: CartContextType["agregar"] = (producto, cantidad = 1) => {
    setItems((prev) => {
      const existe = prev.find((p) => p.id === producto.id);
      if (existe) {
        return prev.map((p) =>
          p.id === producto.id ? { ...p, cantidad: p.cantidad + cantidad } : p
        );
      }
      return [...prev, { ...producto, cantidad }];
    });
  };

  const cambiarCantidad = (id: number, delta: number) => {
    setItems((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, cantidad: Math.max(1, p.cantidad + delta) } : p
      )
    );
  };

  const eliminar = (id: number) =>
    setItems((prev) => prev.filter((p) => p.id !== id));

  const vaciar = () => setItems([]);

  const totalProductos = items.length;
  const subtotal = items.reduce((acc, p) => acc + p.precio * p.cantidad, 0);

  return (
    <CartContext.Provider
      value={{ items, agregar, cambiarCantidad, eliminar, vaciar, totalProductos, subtotal }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return ctx;
}