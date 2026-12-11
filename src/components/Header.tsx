
import { Link } from "react-router";
import {
  ShoppingCart,
  UserRound,
  Search,
  ClipboardList,
} from "lucide-react";

import logo from "../assets/images/logo.png";

function Header() {
  return (
    <header className="w-full bg-linear-to-r from-[#ede4fa] to-25% to-[#6c3fc5] shadow-sm">
      <div className="flex h-20 items-center justify-between gap-6 px-4">

        {/* Logo */}
        <Link to="/" className="flex items-center leading-none">
          <img
            src={logo}
            alt="Logo O'ndeTioMauri"
            className="h-15 w-15 object-contain"
          />
          <span className="font-serif text-2xl font-extrabold text-slate-900">
            O’ndeTio<span className="text-[#ffc83d]">Mauri</span>
          </span>
        </Link>

        {/* Buscador */}
        <div className="flex flex-1 max-w-xl items-center rounded-lg bg-[#ede4fa] px-4 py-2">
          <Search size={20} className="text-[#ffc83d]" />
          <input
            type="text"
            placeholder="Buscar productos..."
            className="w-full bg-transparent px-3 outline-none placeholder:text-gray-500"
          />
        </div>

        {/* Accesos */}
        <div className="flex items-center gap-6">

          <Link
            to="/iniciar-sesion"
            className="flex items-center gap-2 text-[#ffffff] hover:text-[#ffc83d]"
          >
            <UserRound size={22} className="text-[#ffc83d]" />
            <span>Mi cuenta</span>
          </Link>

          <Link
            to="/Repetir-compras"
            className="flex items-center gap-2 text-[#ffffff] hover:text-[#ffc83d]"
          >
            <ClipboardList size={22} className="text-[#ffc83d]" />
            <span>Mis Pedidos</span>
          </Link>

          <Link
            to="/carrito"
            className="flex items-center gap-2 text-[#ffffff] hover:text-[#ffc83d]"
          >
            <ShoppingCart size={23} className="text-[#ffc83d]" />
            <span>Carrito</span>
          </Link>

        </div>
      </div>
    </header>
  );
}

export default Header;
