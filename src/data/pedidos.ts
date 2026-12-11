import type { Pedido } from "../types";

// Los productoId deben existir en tu catalogo.ts
export const pedidosIniciales: Pedido[] = [
  {
    id: 367, fecha: "2026-11-18", favorito: true,
    items: [
      { productoId: 1, cantidad: 1 }, { productoId: 5, cantidad: 1 },
      { productoId: 4, cantidad: 1 }, { productoId: 6, cantidad: 2 },
      { productoId: 7, cantidad: 1 }, { productoId: 8, cantidad: 1 },
    ],
  },
  {
    id: 366, fecha: "2026-11-16", favorito: false,
    items: [
      { productoId: 1, cantidad: 2 }, { productoId: 3, cantidad: 1 },
      { productoId: 2, cantidad: 1 }, { productoId: 5, cantidad: 1 },
    ],
  },
  {
    id: 365, fecha: "2026-11-15", favorito: false,
    items: [
      { productoId: 6, cantidad: 1 }, { productoId: 7, cantidad: 1 },
      { productoId: 8, cantidad: 1 }, { productoId: 4, cantidad: 1 },
      { productoId: 2, cantidad: 1 },
    ],
  },
  {
    id: 364, fecha: "2026-11-10", favorito: true,
    items: [{ productoId: 9, cantidad: 2 }, { productoId: 1, cantidad: 1 }],
  },
  {
    id: 363, fecha: "2026-11-05", favorito: false,
    items: [
      { productoId: 5, cantidad: 2 }, { productoId: 6, cantidad: 1 },
      { productoId: 3, cantidad: 1 },
    ],
  },
  {
    id: 362, fecha: "2026-10-29", favorito: false,
    items: [{ productoId: 2, cantidad: 3 }, { productoId: 10, cantidad: 1 }],
  },
];