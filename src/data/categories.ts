import { Apple, Beef, Croissant, Drumstick, CupSoda } from "lucide-react";
import type { Categoria } from "../types";

import frutas from "../assets/images/categorias/FrutasyVerduras.png";
import carnes from "../assets/images/categorias/Carnes.png";
import panaderia from "../assets/images/categorias/Panaderia.png";
import cecinas from "../assets/images/categorias/Cecinas.png";
import bebidas from "../assets/images/categorias/Bebidas.png";

export const categorias: Categoria[] = [
  { nombre: "Frutas y Verduras", descripcion: "Frescura y calidad garantizada", img: frutas, icono: Apple },
  { nombre: "Carnes", descripcion: "Cortes frescos de la zona", img: carnes, icono: Beef },
  { nombre: "Panadería", descripcion: "Pan recién horneado todos los días", img: panaderia, icono: Croissant },
  { nombre: "Cecinas", descripcion: "Los sabores de siempre", img: cecinas, icono: Drumstick },
  { nombre: "Bebidas", descripcion: "Para acompañar tu comida", img: bebidas, icono: CupSoda },
];