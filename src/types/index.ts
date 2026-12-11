import type { LucideIcon } from "lucide-react";

export interface Product {
  id: number;
  nombre: string;
  categoria: string;
  precio: number;
  proveedor: string;
  img: string;
  vendidos: number;
}

// Un producto en el carrito es un Product + cantidad
export interface CartItem extends Product {
  cantidad: number;
}

export interface Categoria {
  nombre: string;
  descripcion: string;
  img: string;
}

export interface Categoria {
  nombre: string;
  descripcion: string;
  img: string;
  icono: LucideIcon;
}

export interface PedidoItem {
  productoId: number;
  cantidad: number;
}

export interface Pedido {
  id: number;
  fecha: string; // formato "2026-11-18"
  favorito: boolean;
  items: PedidoItem[];
}

export type Rol = "cliente" | "admin";

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  password: string;
  telefono?: string;
  rol: Rol;
}

// Lo que se guarda como sesión (sin la contraseña)
export type Sesion = Omit<Usuario, "password">;

export type EstadoPedido = "pendiente" | "completado" | "cancelado";

export interface PedidoPago {
  medio: string;
  tarjeta: string; // solo los últimos 4 dígitos
  autorizacion: string;
}

export interface Pedido {
  id: number;
  fecha: string;
  creado?: string; // fecha y hora exacta de creación (ISO)
  favorito: boolean;
  items: PedidoItem[];
  usuarioId?: number;
  cliente?: string;
  telefono?: string;
  estado?: EstadoPedido;
  retiro?: string;
  total?: number;
  pago?: PedidoPago;
}