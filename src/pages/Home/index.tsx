
import { Link } from "react-router";
import {
  Store,
  CalendarDays,
  Clock,
  MessageCircle,
  BadgeCheck,
  ShieldCheck,
  RefreshCw,
  Lock,
  Minus,
  Plus,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useRef } from "react";
import MesaProductos from "../../assets/images/MesaProductos.png";
import { catalogo } from "../../data/catalogo";
import { categorias } from "../../data/categories";
import { useCart } from "../../store/CartContext";

// Ids del catálogo que aparecen en "Compras recurrentes"
const idsRecurrentes = [9, 2, 6];
const productosRecurrentes = catalogo.filter((p) => idsRecurrentes.includes(p.id));

function Home() {
  const { items, agregar, cambiarCantidad, eliminar, totalProductos } = useCart();
  const carruselRef = useRef<HTMLDivElement>(null);

  // Cantidad de un producto dentro del carrito (0 si no está)
  const cantidadEn = (id: number) =>
    items.find((i) => i.id === id)?.cantidad ?? 0;

  // Si queda en 0, se saca del carrito
  const restar = (id: number) => {
    if (cantidadEn(id) <= 1) eliminar(id);
    else cambiarCantidad(id, -1);
  };

  const scrollCategorias = (direccion: "izq" | "der") => {
    carruselRef.current?.scrollBy({
      left: direccion === "izq" ? -300 : 300,
      behavior: "smooth",
    });
  };

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">

      {/* BANNER INFORMACION COMPRA */}
      <section className="flex items-center justify-center gap-3 overflow-hidden rounded-full bg-[#ffc83d] px-5 py-3 text-center font-semibold text-slate-900">
        <Store size={28} />
        <span>Compra online y retira en tienda - Sin monto mínimo de compra</span>
      </section>

      <br />

      {/* BANNER PRINCIPAL */}
      <section className="relative flex min-h-87.5 items-center overflow-hidden rounded-2xl bg-[#ede4fa] p-10">

        {/* CONTENIDO DEL BANNER */}
        <div className="z-10 max-w-xl">

          {/* Título */}
          <h1 className="mb-4">
            <span className="block font-serif text-3xl font-normal text-[#452080]">
              Tu almacén de siempre
            </span>
            <span className="block font-serif text-5xl font-bold text-[#452080]">
              Ahora Online
            </span>
          </h1>

          {/* Descripción */}
          <p className="mb-6 text-lg text-[#452080]">
            Compra abarrotes y productos frescos
            <br />
            con la confianza de tu barrio
          </p>

          {/* Botones */}
          <div className="flex flex-wrap gap-3">
            <Link
              to="/productos"
              className="inline-block rounded-lg bg-[#452080] px-6 py-3 font-semibold text-white transition hover:bg-[#6c3fc5]"
            >
              Ver productos
            </Link>

            <Link
              to="/repetir-compras"
              className="inline-block rounded-lg border border-[#452080] bg-white px-6 py-3 font-semibold text-[#452080] transition hover:bg-[#ffc83d]"
            >
              Repetir compra
            </Link>
          </div>
        </div>

        {/* IMAGEN DEL BANNER */}
        <div className="absolute right-0 top-0 hidden h-full w-1/2 md:block">
          <img
            src={MesaProductos}
            alt="Productos frescos y abarrotes"
            className="h-full w-full object-cover mask-[linear-gradient(105deg,transparent_15%,black_45%)] [-webkit-mask-image:linear-gradient(105deg,transparent_15%,black_45%)]"
          />

          {/* Etiqueta sobre la imagen */}
          <div className="absolute right-6 top-6 flex items-center gap-2 rounded-xl bg-white px-4 py-2 shadow-md">
            <BadgeCheck size={36} className="text-[#452080]" />
            <span className="text-center text-sm font-semibold leading-tight text-slate-900">
              Frescura
              <br />
              garantizada
            </span>
          </div>
        </div>

      </section>

      <br />

      {/* BANNER INFORMACION NEGOCIO */}
      <section className="flex flex-wrap items-center justify-around gap-4 overflow-hidden rounded-full bg-[#ede4fa] px-7 py-4 text-slate-900">
        <div className="flex items-center gap-2">
          <Store size={32} />
          <span>Retiro en tienda</span>
        </div>

        <div className="flex items-center gap-2">
          <CalendarDays size={32} />
          <span>Lun-Vie 08:00 - 21:00</span>
        </div>

        <div className="flex items-center gap-2">
          <Clock size={32} />
          <span>Sáb 10:00 - 18:00</span>
        </div>

        <div className="flex items-center gap-2">
          <MessageCircle size={32} />
          <span>Te avisamos por WhatsApp</span>
        </div>
      </section>

      <br />

      {/* COMPRAS RECURRENTES */}
      <h2 className="mb-4 font-serif text-3xl font-bold text-[#ffc83d]">
        Compras recurrentes
      </h2>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {productosRecurrentes.map((p) => (
          <div
            key={p.id}
            className="flex items-center gap-3 overflow-hidden rounded-2xl bg-[#ede4fa] pr-3"
          >
            <img
              src={p.img}
              alt={p.nombre}
              className="h-28 w-24 rounded-r-none rounded-l-2xl bg-white object-cover"
            />
            <div>
              <p className="font-semibold text-slate-900">{p.nombre}</p>
              <p className="mb-2 text-sm font-semibold text-[#6c3fc5]">
                ${p.precio.toLocaleString("es-CL")}
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => restar(p.id)}
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-[#452080] text-white hover:bg-[#6c3fc5]"
                  aria-label={`Quitar una unidad de ${p.nombre}`}
                >
                  <Minus size={14} />
                </button>
                <span className="w-10 rounded-md bg-white py-0.5 text-center text-sm">
                  {cantidadEn(p.id)}
                </span>
                <button
                  onClick={() => agregar(p)}
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-[#452080] text-white hover:bg-[#6c3fc5]"
                  aria-label={`Agregar una unidad de ${p.nombre}`}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Tarjeta del carrito */}
        <div className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-[#ede4fa] p-4 text-center">
          <div className="flex items-center gap-2 text-slate-900">
            <ShoppingCart size={24} />
            <span className="font-semibold">Tu carrito</span>
          </div>
          <p className="text-xs font-semibold text-[#6c3fc5]">
            {totalProductos} productos
          </p>
          <Link
            to="/carrito"
            className="mt-2 rounded-lg bg-[#452080] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#6c3fc5]"
          >
            Ir al Carrito
          </Link>
        </div>
      </section>

      <br />

      {/* CATEGORIAS */}
      <h2 className="mb-4 font-serif text-3xl font-bold text-[#ffc83d]">
        Categorías
      </h2>

      <section className="flex items-center gap-2">
        <button
          onClick={() => scrollCategorias("izq")}
          className="text-slate-700 hover:text-[#6c3fc5]"
          aria-label="Anterior"
        >
          <ChevronLeft size={36} strokeWidth={1.5} />
        </button>

        <div
          ref={carruselRef}
          className="flex flex-1 gap-5 overflow-x-auto scroll-smooth scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
          {categorias.map((c) => (
            <Link
              key={c.nombre}
              to={`/productos?categoria=${encodeURIComponent(c.nombre)}`}
              className="w-36 shrink-0 overflow-hidden rounded-xl border border-black bg-[#452080] text-center transition hover:shadow-md"
            >
              <img src={c.img} alt={c.nombre} className="h-24 w-full object-cover" />
              <span className="block py-1 text-sm text-[#ffffff]">{c.nombre}</span>
            </Link>
          ))}
        </div>

        <button
          onClick={() => scrollCategorias("der")}
          className="text-slate-700 hover:text-[#6c3fc5]"
          aria-label="Siguiente"
        >
          <ChevronRight size={36} strokeWidth={1.5} />
        </button>
      </section>

      <br />

      {/* BANNER GARANTIAS */}
      <section className="flex flex-wrap items-center justify-around gap-4 overflow-hidden rounded-full bg-[#ede4fa] px-7 py-3 text-sm text-slate-900">
        <div className="flex items-center gap-2">
          <ShieldCheck size={28} className="text-[#452080]" />
          <span>Selección cuidadosa de productos</span>
        </div>
        <div className="flex items-center gap-2">
          <RefreshCw size={28} className="text-[#452080]" />
          <span>Cambios o reembolsos</span>
        </div>
        <div className="flex items-center gap-2">
          <Lock size={28} className="text-[#452080]" />
          <span>Pago seguro con Webpay</span>
        </div>
      </section>

    </main>
  );
}

export default Home;
