
import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import {
  Store,
  History,
  CalendarDays,
  RefreshCw,
  Star,
  Filter,
  DollarSign,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  ShoppingBag,
  Eye,
} from "lucide-react";

import { catalogo } from "../../data/catalogo";
import { useAuth } from "../../store/AuthContext";
import { usePedidos } from "../../store/PedidosContext";
import { useCart } from "../../store/CartContext";
import type { Pedido, Product } from "../../types";

type Vista = "todos" | "frecuentes" | "favoritos";

interface Linea {
  producto: Product;
  cantidad: number;
}

const POR_PAGINA = 3;
const MAX_MINIATURAS = 4;

function formato(n: number): string {
  return `$${n.toLocaleString("es-CL")}`;
}

function formatearFecha(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

// Convierte los items del pedido en productos reales del catálogo
function lineasDe(pedido: Pedido): Linea[] {
  return pedido.items.flatMap((it) => {
    const producto = catalogo.find((p) => p.id === it.productoId);
    return producto ? [{ producto, cantidad: it.cantidad }] : [];
  });
}

function RepeatPurchases() {
  const navigate = useNavigate();

  const { agregar } = useCart();
  const { usuario } = useAuth();
  const { pedidos: todos, alternarFavorito } = usePedidos();

  const pedidos = useMemo(
    () => todos.filter((p) => p.usuarioId === usuario?.id),
    [todos, usuario?.id]
  );

  const [vista, setVista] = useState<Vista>("todos");
  const [orden, setOrden] = useState("fecha-desc");
  const [pagina, setPagina] = useState(1);
  const [agregado, setAgregado] = useState<number | null>(null);

  // Cada pedido con sus líneas y su total calculado
  const conLineas = useMemo(
    () =>
      pedidos.map((pedido) => {
        const lineas = lineasDe(pedido);
        const total = lineas.reduce(
          (acc, l) => acc + l.producto.precio * l.cantidad,
          0
        );

        return { pedido, lineas, total };
      }),
    [pedidos]
  );

  // Ordenar y filtrar pedidos
  const lista = useMemo(() => {
    const base =
      vista === "favoritos"
        ? conLineas.filter((o) => o.pedido.favorito)
        : conLineas;

    return [...base].sort((a, b) => {
      if (orden === "fecha-asc")
        return a.pedido.fecha.localeCompare(b.pedido.fecha);

      if (orden === "monto-asc") return a.total - b.total;

      if (orden === "monto-desc") return b.total - a.total;

      return b.pedido.fecha.localeCompare(a.pedido.fecha);
    });
  }, [conLineas, vista, orden]);

  // Productos que aparecen en 2 o más pedidos
  const frecuentes = useMemo(() => {
    const conteo = new Map<number, number>();

    pedidos.forEach((p) =>
      p.items.forEach((it) =>
        conteo.set(
          it.productoId,
          (conteo.get(it.productoId) ?? 0) + 1
        )
      )
    );

    return catalogo
      .filter((p) => (conteo.get(p.id) ?? 0) >= 2)
      .map((producto) => ({
        producto,
        veces: conteo.get(producto.id) ?? 0,
      }))
      .sort((a, b) => b.veces - a.veces);
  }, [pedidos]);

  // Paginación
  const totalPaginas = Math.max(
    1,
    Math.ceil(lista.length / POR_PAGINA)
  );

  const paginaActual = Math.min(pagina, totalPaginas);

  const visibles = lista.slice(
    (paginaActual - 1) * POR_PAGINA,
    paginaActual * POR_PAGINA
  );

  const cambiarVista = (v: Vista) => {
    setVista(v);
    setPagina(1);
  };

  const cambiarOrden = (valor: string) => {
    setOrden(valor);
    setPagina(1);
  };

  // Agregar nuevamente un pedido al carrito
  const repetirPedido = (id: number, lineas: Linea[]) => {
    lineas.forEach((l) => agregar(l.producto, l.cantidad));

    setAgregado(id);
    setTimeout(() => setAgregado(null), 1500);
  };

  const claseMenu = (v: Vista) =>
    "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left " +
    (vista === v
      ? "bg-[#ffc83d] font-semibold"
      : "hover:bg-white/60");

  return (
    <main className="mx-auto max-w-6xl px-6 py-6">

      {/* Banner retiro */}
      <section className="mb-5 flex items-center justify-center gap-3 rounded-full bg-[#ffc83d] px-5 py-2 text-center font-semibold text-slate-900">
        <Store size={26} />
        <span>
          Retiro en tienda Lun-Vie 08:00 - 21:00 | Sáb 10:00 - 18:00
        </span>
      </section>

      <div className="grid gap-5 md:grid-cols-[220px_1fr]">

        {/* Columna izquierda */}
        <aside className="flex flex-col gap-4">

          {/* Menú lateral */}
          <div className="overflow-hidden rounded-2xl bg-[#ede4fa]">
            <div className="flex items-center justify-center gap-2 bg-[#452080] py-2 font-semibold text-white">
              <History size={22} />
              <span>Menú lateral</span>
            </div>

            <div className="space-y-1 p-2 text-sm">
              <button
                onClick={() => cambiarVista("todos")}
                className={claseMenu("todos")}
              >
                <CalendarDays size={20} className="text-[#452080]" />
                <span>Todos mis pedidos</span>
              </button>

              <button
                onClick={() => cambiarVista("frecuentes")}
                className={claseMenu("frecuentes")}
              >
                <RefreshCw size={20} className="text-[#452080]" />
                <span>Compras frecuentes</span>
              </button>

              <button
                onClick={() => cambiarVista("favoritos")}
                className={claseMenu("favoritos")}
              >
                <Star size={20} className="text-[#452080]" />
                <span>Pedidos favoritos</span>
              </button>
            </div>
          </div>

          {/* Filtrar pedidos */}
          <div className="overflow-hidden rounded-2xl bg-[#ede4fa]">
            <div className="flex items-center justify-center gap-2 bg-[#452080] py-2 font-semibold text-white">
              <Filter size={22} />
              <span>Filtrar pedidos</span>
            </div>

            <div className="space-y-3 p-3 text-sm">
              <div className="relative">
                <CalendarDays
                  size={18}
                  className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[#452080]"
                />

                <select
                  value={orden.startsWith("fecha") ? orden : ""}
                  onChange={(e) =>
                    e.target.value && cambiarOrden(e.target.value)
                  }
                  className="w-full appearance-none rounded-md bg-white py-1.5 pl-8 pr-7 outline-none"
                >
                  <option value="" disabled>Por fecha</option>
                  <option value="fecha-desc">Más recientes</option>
                  <option value="fecha-asc">Más antiguos</option>
                </select>

                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2"
                />
              </div>

              <div className="relative">
                <DollarSign
                  size={18}
                  className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[#452080]"
                />

                <select
                  value={orden.startsWith("monto") ? orden : ""}
                  onChange={(e) =>
                    e.target.value && cambiarOrden(e.target.value)
                  }
                  className="w-full appearance-none rounded-md bg-white py-1.5 pl-8 pr-7 outline-none"
                >
                  <option value="" disabled>Monto</option>
                  <option value="monto-desc">Mayor a menor</option>
                  <option value="monto-asc">Menor a mayor</option>
                </select>

                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2"
                />
              </div>
            </div>
          </div>

          {/* Compra más rápido */}
          <div className="rounded-2xl bg-[#ede4fa] p-4 text-sm">
            <p className="mb-2 font-semibold text-[#452080]">
              Compra más rápido
            </p>

            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#452080] text-white">
                <ShoppingBag size={20} />
              </span>

              <p className="text-xs text-[#6c3fc5]">
                Repite tus pedidos favoritos con un clic
              </p>
            </div>
          </div>
        </aside>

        {/* Contenido */}
        <section>

          {/* Banner */}
          <div className="relative mb-4 flex min-h-32 items-center gap-5 overflow-hidden rounded-2xl bg-linear-to-r from-[#452080] to-[#6c3fc5] p-6 text-white">
            <div className="relative hidden shrink-0 sm:block">
              <ShoppingCart size={64} />
              <RefreshCw
                size={36}
                className="absolute -right-4 top-2 text-[#ffc83d]"
              />
            </div>

            <div className="flex-1 sm:pl-4">
              <h1 className="font-serif text-3xl font-bold">
                Repetir compras
              </h1>

              <p className="text-sm font-semibold">
                Tus pedidos anteriores, al alcance de un clic
              </p>
            </div>

            <ShoppingBag
              size={72}
              className="hidden text-[#ffc83d] md:block"
            />
          </div>

          {/* Vista: compras frecuentes */}
          {vista === "frecuentes" && (
            frecuentes.length === 0 ? (
              <div className="rounded-2xl bg-[#ede4fa] p-10 text-center text-slate-700">
                Aún no tienes productos que repitas seguido.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {frecuentes.map(({ producto: p, veces }) => (
                  <article
                    key={p.id}
                    className="flex flex-col overflow-hidden rounded-xl bg-[#ede4fa] text-center"
                  >
                    <img
                      src={p.img}
                      alt={p.nombre}
                      className="mx-auto h-24 object-contain pt-3"
                    />

                    <h3 className="px-2 pt-1 text-sm text-slate-900">
                      {p.nombre}
                    </h3>

                    <p className="text-xs text-[#6c3fc5]">
                      Lo pediste {veces} veces
                    </p>

                    <p className="pb-2 font-bold text-[#6c3fc5]">
                      {formato(p.precio)}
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
            )
          )}

          {/* Vistas: todos / favoritos */}
          {vista !== "frecuentes" && (
            <>
              {visibles.length === 0 ? (
                <div className="rounded-2xl bg-[#ede4fa] p-10 text-center text-slate-700">
                  {vista === "favoritos"
                    ? "Todavía no marcas pedidos como favoritos."
                    : "No tienes pedidos anteriores."}
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {visibles.map(({ pedido, lineas, total }) => {
                    const miniaturas = lineas.slice(0, MAX_MINIATURAS);
                    const extra = lineas.length - miniaturas.length;

                    return (
                      <article
                        key={pedido.id}
                        className="rounded-2xl border border-black bg-white"
                      >
                        <div className="flex flex-wrap items-center gap-4 p-3">

                          {/* Datos del pedido */}
                          <div className="w-44 shrink-0">
                            <div className="flex items-center gap-2 text-[#452080]">
                              <CalendarDays size={18} />

                              <span className="font-semibold">
                                Pedido #{pedido.id}
                              </span>

                              <button
                                onClick={() => alternarFavorito(pedido.id)}
                                aria-label="Marcar como favorito"
                                className="ml-auto"
                              >
                                <Star
                                  size={18}
                                  className={
                                    pedido.favorito
                                      ? "fill-[#ffc83d] text-[#ffc83d]"
                                      : "text-slate-400"
                                  }
                                />
                              </button>
                            </div>

                            <p className="text-xs text-slate-600">
                              {formatearFecha(pedido.fecha)} • {lineas.length} productos
                            </p>

                            <span className="mt-1 inline-block rounded-full bg-[#452080] px-3 py-0.5 text-xs font-bold text-white">
                              Total: {formato(total)}
                            </span>
                          </div>

                          <div className="hidden h-12 w-px bg-slate-400 sm:block" />

                          {/* Miniaturas */}
                          <div className="flex flex-1 items-center gap-2">
                            {miniaturas.map((l) => (
                              <img
                                key={l.producto.id}
                                src={l.producto.img}
                                alt={l.producto.nombre}
                                title={l.producto.nombre}
                                className="h-12 w-12 rounded-lg bg-[#ede4fa] object-contain"
                              />
                            ))}

                            {extra > 0 && (
                              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ede4fa] text-sm font-semibold text-[#452080]">
                                +{extra}
                              </span>
                            )}
                          </div>

                          <div className="hidden h-12 w-px bg-slate-400 sm:block" />

                          {/* Acciones */}
                          <div className="flex w-44 shrink-0 flex-col gap-2 text-xs font-semibold">
                            <button
                              onClick={() => repetirPedido(pedido.id, lineas)}
                              className="flex items-center justify-center gap-2 rounded-md bg-[#ffc83d] py-1.5 text-slate-900 hover:brightness-95"
                            >
                              <ShoppingCart size={16} />

                              <span>
                                {agregado === pedido.id
                                  ? "¡Agregado!"
                                  : "Agregar al carrito"}
                              </span>
                            </button>

                            {/* Navegar a los detalles del pedido */}
                            <button
                              onClick={() => navigate(`/pedido/${pedido.id}`)}
                              className="flex items-center justify-center gap-2 rounded-md border border-[#452080] bg-[#ede4fa] py-1.5 text-[#452080] hover:bg-white"
                            >
                              <Eye size={16} />
                              <span>Ver detalles</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Paginación */}
              {totalPaginas > 1 && (
                <div className="mt-5 flex items-center justify-center gap-2">
                  <button
                    onClick={() =>
                      setPagina(Math.max(1, paginaActual - 1))
                    }
                    disabled={paginaActual === 1}
                    aria-label="Página anterior"
                    className="flex h-7 w-7 items-center justify-center rounded-md bg-[#452080] text-white disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {Array.from(
                    { length: totalPaginas },
                    (_, i) => i + 1
                  ).map((n) => (
                    <button
                      key={n}
                      onClick={() => setPagina(n)}
                      className={
                        "h-7 w-7 rounded-md font-semibold " +
                        (n === paginaActual
                          ? "bg-[#452080] text-white"
                          : "bg-[#ede4fa] text-[#452080] hover:bg-white")
                      }
                    >
                      {n}
                    </button>
                  ))}

                  <button
                    onClick={() =>
                      setPagina(Math.min(totalPaginas, paginaActual + 1))
                    }
                    disabled={paginaActual === totalPaginas}
                    aria-label="Página siguiente"
                    className="flex h-7 w-7 items-center justify-center rounded-md bg-[#452080] text-white disabled:opacity-40"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default RepeatPurchases;
