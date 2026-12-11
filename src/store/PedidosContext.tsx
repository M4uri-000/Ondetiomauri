
import { createContext, useContext, useState, type ReactNode } from "react";
import { aISO } from "../utils/fechas";
import type {
  CartItem,
  EstadoPedido,
  Pedido,
  PedidoPago,
  Sesion,
} from "../types";

const CLAVE = "ondetiomauri_pedidos";
const PRIMER_NUMERO = 1001;
const ID_CLIENTE_DEMO = -1;

// Pedidos iniciales del cliente de demostración
function crearPedidosDemo(): Omit<Pedido, "id">[] {
  return [
    {
      fecha: "2026-11-18",
      creado: "2026-11-18T12:30:00.000Z",
      favorito: true,
      usuarioId: ID_CLIENTE_DEMO,
      cliente: "Cliente Demo",
      telefono: "912345678",
      estado: "completado",
      retiro: "Retiro en tienda",
      total: 4600,
      pago: {
        medio: "Tarjeta",
        tarjeta: "4242",
        autorizacion: "DEMO1001",
      },
      items: [
        { productoId: 9, cantidad: 1 },
        { productoId: 12, cantidad: 2 },
      ],
    },
    {
      fecha: "2026-11-25",
      creado: "2026-11-25T15:00:00.000Z",
      favorito: false,
      usuarioId: ID_CLIENTE_DEMO,
      cliente: "Cliente Demo",
      telefono: "912345678",
      estado: "completado",
      retiro: "Retiro en tienda",
      total: 4200,
      pago: {
        medio: "Tarjeta",
        tarjeta: "4242",
        autorizacion: "DEMO1002",
      },
      items: [
        { productoId: 11, cantidad: 2 },
        { productoId: 12, cantidad: 1 },
      ],
    },
    {
      fecha: "2026-12-08",
      creado: "2026-12-08T10:15:00.000Z",
      favorito: true,
      usuarioId: ID_CLIENTE_DEMO,
      cliente: "Cliente Demo",
      telefono: "912345678",
      estado: "pendiente",
      retiro: "Retiro en tienda",
      total: 6460,
      pago: {
        medio: "Tarjeta",
        tarjeta: "4242",
        autorizacion: "DEMO1003",
      },
      items: [
        { productoId: 1, cantidad: 1 },
        { productoId: 2, cantidad: 2 },
        { productoId: 6, cantidad: 1 },
      ],
    },
    {
      fecha: "2026-12-09",
      creado: "2026-12-09T16:45:00.000Z",
      favorito: false,
      usuarioId: ID_CLIENTE_DEMO,
      cliente: "Cliente Demo",
      telefono: "912345678",
      estado: "cancelado",
      retiro: "Retiro en tienda",
      total: 7400,
      pago: {
        medio: "Tarjeta",
        tarjeta: "4242",
        autorizacion: "DEMO1004",
      },
      items: [
        { productoId: 9, cantidad: 2 },
        { productoId: 10, cantidad: 1 },
        { productoId: 11, cantidad: 1 },
      ],
    },
  ];
}

function cargar(): Pedido[] {
  try {
    const raw = localStorage.getItem(CLAVE);
    const pedidos: Pedido[] = raw ? JSON.parse(raw) : [];

    // No duplicar los pedidos de demostración
    if (pedidos.some((p) => p.usuarioId === ID_CLIENTE_DEMO)) {
      return pedidos;
    }

    const demo = crearPedidosDemo();

    // Obtener el siguiente número disponible
    let siguienteId =
      pedidos.reduce(
        (mayor, p) => Math.max(mayor, p.id),
        PRIMER_NUMERO - 1
      ) + 1;

    const nuevos: Pedido[] = demo.map((p) => ({
      ...p,
      id: siguienteId++,
    }));

    const actualizados = [...pedidos, ...nuevos];

    localStorage.setItem(CLAVE, JSON.stringify(actualizados));

    return actualizados;
  } catch {
    return [];
  }
}

interface NuevoPedido {
  usuario: Sesion;
  nombre: string;
  telefono: string;
  items: CartItem[];
  total: number;
  retiro: string;
  pago: PedidoPago;
}

interface PedidosContextType {
  pedidos: Pedido[];
  crearPedido: (datos: NuevoPedido) => Pedido;
  alternarFavorito: (id: number) => void;
  cambiarEstado: (id: number, estado: EstadoPedido) => void;
}

const PedidosContext = createContext<PedidosContextType | null>(null);

export function PedidosProvider({ children }: { children: ReactNode }) {
  const [pedidos, setPedidos] = useState<Pedido[]>(cargar);

  const guardar = (lista: Pedido[]) => {
    setPedidos(lista);
    localStorage.setItem(CLAVE, JSON.stringify(lista));
  };

  const crearPedido: PedidosContextType["crearPedido"] = (datos) => {
    const id =
      pedidos.reduce(
        (mayor, p) => Math.max(mayor, p.id),
        PRIMER_NUMERO - 1
      ) + 1;

    const nuevo: Pedido = {
      id,
      fecha: aISO(new Date()),
      creado: new Date().toISOString(),
      favorito: false,
      items: datos.items.map((i) => ({
        productoId: i.id,
        cantidad: i.cantidad,
      })),
      usuarioId: datos.usuario.id,
      cliente: datos.nombre,
      telefono: datos.telefono,
      estado: "pendiente",
      retiro: datos.retiro,
      total: datos.total,
      pago: datos.pago,
    };

    guardar([nuevo, ...pedidos]);
    return nuevo;
  };

  const alternarFavorito = (id: number) => {
    guardar(
      pedidos.map((p) =>
        p.id === id ? { ...p, favorito: !p.favorito } : p
      )
    );
  };

  const cambiarEstado = (id: number, estado: EstadoPedido) => {
    guardar(
      pedidos.map((p) =>
        p.id === id ? { ...p, estado } : p
      )
    );
  };

  return (
    <PedidosContext.Provider
      value={{ pedidos, crearPedido, alternarFavorito, cambiarEstado }}
    >
      {children}
    </PedidosContext.Provider>
  );
}

export function usePedidos() {
  const ctx = useContext(PedidosContext);

  if (!ctx) {
    throw new Error("usePedidos debe usarse dentro de <PedidosProvider>");
  }

  return ctx;
}
