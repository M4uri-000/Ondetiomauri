import pan from "../assets/images/productos/Pan.png";
import leche from "../assets/images/productos/CajadeLeche.png";
import tallarines from "../assets/images/productos/Tallarines.png";

interface ProductoRecurrente {
  id: number;
  nombre: string;
  precio: number;
  img: string;
  cantidad: number;
}

export const productosRecurrentes: ProductoRecurrente[] = [
  { id: 1, nombre: "Pan", precio: 2200, img: pan, cantidad: 1 },
  { id: 2, nombre: "Caja leche 1L", precio: 3100, img: leche, cantidad: 2 },
  { id: 3, nombre: "Tallarines", precio: 1990, img: tallarines, cantidad: 2 },
];