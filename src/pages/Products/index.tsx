import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  Store,
  LayoutGrid,
  Filter,
  ShoppingCart,
  ShoppingBasket,
  ChevronDown,
} from "lucide-react";
import { catalogo } from "../../data/catalogo";
import { categorias } from "../../data/categories";
import { useCart } from "../../store/CartContext";

const POR_PAGINA = 8;

const rangosPrecio = [
  { label: "$0 - $1000", min: 0, max: 1000 },
  { label: "$1000 - $2000", min: 1000, max: 2000 },
  { label: "$2000 - $4000", min: 2000, max: 4000 },
];

// Ignora tildes y mayúsculas al buscar
function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

// Agrega el valor a la lista si no está, o lo quita si ya estaba
function toggle<T>(lista: T[], valor: T): T[] {
  return lista.includes(valor)
    ? lista.filter((v) => v !== valor)
    : [...lista, valor];
}

function Products() {
  const [params, setParams] = useSearchParams();
  const { agregar } = useCart();

  const categoria = params.get("categoria") ?? "";
  const buscar = params.get("buscar") ?? "";
  const pagina = Number(params.get("pagina") ?? 1);

  const [orden, setOrden] = useState("vendidos");
  const [rangos, setRangos] = useState<string[]>([]);
  const [proveedores, setProveedores] = useState<string[]>([]);

  // Productos de la categoría / búsqueda actual (antes de los filtros laterales)
  const base = useMemo(
    () =>
      catalogo.filter(
        (p) =>
          (!categoria || p.categoria === categoria) &&
          (!buscar || normalizar(p.nombre).includes(normalizar(buscar)))
      ),
    [categoria, buscar]
  );

  const listaProveedores = useMemo(
    () => [...new Set(base.map((p) => p.proveedor))],
    [base]
  );

  // Ignora proveedores marcados que ya no existen en la categoría actual
  const proveedoresActivos = proveedores.filter((p) =>
    listaProveedores.includes(p)
  );

  const filtrados = useMemo(() => {
    const lista = base.filter((p) => {
      const okPrecio =
        rangos.length === 0 ||
        rangosPrecio.some(
          (r) =>
            rangos.includes(r.label) && p.precio >= r.min && p.precio <= r.max
        );
      const okProveedor =
        proveedoresActivos.length === 0 ||
        proveedoresActivos.includes(p.proveedor);
      return okPrecio && okProveedor;
    });

    return [...lista].sort((a, b) => {
      if (orden === "precio-asc") return a.precio - b.precio;
      if (orden === "precio-desc") return b.precio - a.precio;
      if (orden === "nombre") return a.nombre.localeCompare(b.nombre);
      return b.vendidos - a.vendidos;
    });
  }, [base, rangos, proveedoresActivos, orden]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const paginaActual = Math.min(Math.max(1, pagina), totalPaginas);
  const inicio = (paginaActual - 1) * POR_PAGINA;
  const visibles = filtrados.slice(inicio, inicio + POR_PAGINA);

  const irAPagina = (n: number) => {
    const nuevo = new URLSearchParams(params);
    nuevo.set("pagina", String(n));
    setParams(nuevo);
  };

  const resetPagina = () => {
    const nuevo = new URLSearchParams(params);
    nuevo.delete("pagina");
    setParams(nuevo);
  };

  const info = categorias.find((c) => c.nombre === categoria);

  const titulo = buscar
    ? `Resultados para "${buscar}"`
    : info
    ? info.nombre
    : "Todos los productos";

  const subtitulo = buscar
    ? categoria
      ? `En ${categoria}`
      : "En todas las categorías"
    : info
    ? info.descripcion
    : "Todo lo que necesitas en un solo lugar";

  // Enlace a una categoría conservando la búsqueda activa
  const linkCategoria = (nombre: string) => {
    const url = `/productos?categoria=${encodeURIComponent(nombre)}`;
    return buscar ? `${url}&buscar=${encodeURIComponent(buscar)}` : url;
  };

  const linkTodas = buscar
    ? `/productos?buscar=${encodeURIComponent(buscar)}`
    : "/productos";

  return (
    <main className="mx-auto max-w-6xl px-6 py-6">

      {/* Banner retiro */}
      <section className="mb-5 flex items-center justify-center gap-3 rounded-full bg-[#ffc83d] px-5 py-2 text-center font-semibold text-slate-900">
        <Store size={26} />
        <span>Retiro en tienda Lun-Vie 08:00 - 21:00 | Sáb 10:00 - 18:00</span>
      </section>

      <div className="grid gap-5 md:grid-cols-[220px_1fr]">

        {/* Columna izquierda */}
        <aside className="flex flex-col gap-4">

          {/* Categorías */}
          <div className="overflow-hidden rounded-2xl bg-[#ede4fa]">
            <div className="flex items-center justify-center gap-2 bg-[#452080] py-2 font-semibold text-white">
              <LayoutGrid size={22} />
              <span>Categorías</span>
            </div>
            <ul className="p-2 text-sm">
              <li>
                <Link
                  to={linkTodas}
                  className={
                    "flex items-center gap-2 rounded-md px-3 py-2 " +
                    (!categoria
                      ? "bg-[#ffc83d] font-semibold"
                      : "hover:bg-white/60")
                  }
                >
                  <ShoppingBasket size={20} className="text-[#452080]" />
                  <span>Todas</span>
                </Link>
              </li>

              {categorias.map((c) => {
                const Icono = c.icono;
                return (
                  <li key={c.nombre}>
                    <Link
                      to={linkCategoria(c.nombre)}
                      className={
                        "flex items-center gap-2 rounded-md px-3 py-2 " +
                        (categoria === c.nombre
                          ? "bg-[#ffc83d] font-semibold"
                          : "hover:bg-white/60")
                      }
                    >
                      <Icono size={20} className="text-[#452080]" />
                      <span>{c.nombre}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Filtros */}
          <div className="overflow-hidden rounded-2xl bg-[#ede4fa]">
            <div className="flex items-center justify-center gap-2 bg-[#452080] py-2 font-semibold text-white">
              <Filter size={22} />
              <span>Filtros</span>
            </div>
            <div className="space-y-3 p-3 text-sm">
              <div>
                <p className="mb-1 font-semibold">Precios</p>
                {rangosPrecio.map((r) => (
                  <label key={r.label} className="flex items-center gap-2 py-0.5">
                    <input
                      type="checkbox"
                      checked={rangos.includes(r.label)}
                      onChange={() => {
                        setRangos(toggle(rangos, r.label));
                        resetPagina();
                      }}
                      className="accent-[#452080]"
                    />
                    {r.label}
                  </label>
                ))}
              </div>

              <div>
                <p className="mb-1 font-semibold">Proveedor</p>
                {listaProveedores.map((prov) => (
                  <label key={prov} className="flex items-center gap-2 py-0.5">
                    <input
                      type="checkbox"
                      checked={proveedoresActivos.includes(prov)}
                      onChange={() => {
                        setProveedores(toggle(proveedoresActivos, prov));
                        resetPagina();
                      }}
                      className="accent-[#452080]"
                    />
                    {prov}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Contenido */}
        <section>

          {/* Banner de categoría */}
          <div className="relative mb-4 min-h-32 overflow-hidden rounded-2xl bg-linear-to-r from-[#452080] to-[#6c3fc5] p-6 text-white">
            <div className="relative z-10 max-w-sm">
              <h1 className="font-serif text-3xl font-bold">{titulo}</h1>
              <p className="text-sm font-semibold">{subtitulo}</p>
            </div>
            {info && (
              <img
                src={info.img}
                alt=""
                className="absolute right-0 top-0 h-full w-1/2 object-cover mask-[linear-gradient(105deg,transparent_10%,black_45%)] [-webkit-mask-image:linear-gradient(105deg,transparent_10%,black_45%)]"
              />
            )}
          </div>

          {/* Ordenar */}
          <div className="relative mb-4 w-fit">
            <select
              value={orden}
              onChange={(e) => {
                setOrden(e.target.value);
                resetPagina();
              }}
              className="appearance-none rounded-full bg-[#ede4fa] py-2 pl-5 pr-10 text-sm outline-none"
            >
              <option value="vendidos">Ordenar por: Más vendidos</option>
              <option value="precio-asc">Ordenar por: Menor precio</option>
              <option value="precio-desc">Ordenar por: Mayor precio</option>
              <option value="nombre">Ordenar por: Nombre (A-Z)</option>
            </select>
            <ChevronDown
              size={18}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
            />
          </div>

          {/* Grilla de productos */}
          {visibles.length === 0 ? (
            <div className="rounded-2xl bg-[#ede4fa] p-10 text-center text-slate-700">
              No encontramos productos con esos criterios.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {visibles.map((p) => (
                <article
                  key={p.id}
                  className="flex flex-col overflow-hidden rounded-xl bg-[#ede4fa] text-center"
                >
                  <img
                    src={p.img}
                    alt={p.nombre}
                    className="mx-auto h-24 object-contain pt-3"
                  />
                  <h3 className="px-2 pt-1 text-sm text-slate-900">{p.nombre}</h3>
                  <p className="pb-2 font-bold text-[#6c3fc5]">
                    ${p.precio.toLocaleString("es-CL")}
                  </p>
                  <button
                    onClick={() => agregar(p)}
                    className="mt-auto flex items-center justify-center gap-2 bg-[#ffc83d] py-1.5 text-sm font-semibold text-slate-900 hover:brightness-95"
                  >
                    <ShoppingCart size={18} />
                    <span>Agregar al carrito</span>
                  </button>
                </article>
              ))}
            </div>
          )}

          {/* Pie: contador + paginación */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
            <span>
              Mostrando {filtrados.length === 0 ? 0 : inicio + 1} -{" "}
              {inicio + visibles.length} de {filtrados.length} productos
            </span>
            <div className="flex gap-2">
              {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  onClick={() => irAPagina(n)}
                  className={
                    "h-7 w-7 rounded-md font-semibold text-white " +
                    (n === paginaActual
                      ? "bg-[#452080]"
                      : "bg-[#6c3fc5] hover:bg-[#452080]")
                  }
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

        </section>
      </div>
    </main>
  );
}

export default Products;