import type { Product } from "../types";
import manzana from "../assets/images/productos/Manzana.png";
import pan from "../assets/images/productos/pan.png";
import mortadela from "../assets/images/productos/Mortadela.png";
import Papas from "../assets/images/productos/Papas.png";
import Platano from "../assets/images/productos/Platano.png";
import tallarines from "../assets/images/productos/Tallarines.png";
import Cajadeleche from "../assets/images/productos/CajadeLeche.png";


export const catalogo: Product[] = [
  { id: 1, nombre: "Manzana roja 1 kg", categoria: "Frutas y Verduras", precio: 1990, proveedor: "Valles del Ñuble", img: manzana, vendidos: 120 },
  { id: 2, nombre: "Plátano 1 kg", categoria: "Frutas y Verduras", precio: 1490, proveedor: "Tempofrut", img: Platano, vendidos: 98 },
  { id: 6, nombre: "Papas 1 kg", categoria: "Frutas y Verduras", precio: 1490, proveedor: "Valles del Ñuble", img: Papas, vendidos: 130 },
  { id: 9, nombre: "Pan 1 kg", categoria: "Panadería", precio: 2200, proveedor: "Valles del Ñuble", img: pan, vendidos: 200 },
  { id: 10, nombre: "Mortadela J.", categoria: "Cecinas", precio: 1500, proveedor: "Valles del Ñuble", img: mortadela, vendidos: 55 },
  { id: 11, nombre: "Tallarines", categoria: "Pastas", precio: 1500, proveedor: "carozzi", img: tallarines, vendidos: 75 },
  { id: 12, nombre: "Caja de Leche", categoria: "Lácteos", precio: 1200, proveedor: "Valles del Ñuble", img: Cajadeleche, vendidos: 80 },
  // ...agrega el resto de tus productos
];