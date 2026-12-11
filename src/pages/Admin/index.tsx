import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import {
  Store,
  Settings,
  Package,
  TrendingUp,
  ClipboardList,
  PackageCheck,
  ShoppingCart,
  Check,
  Clock,
  X,
  Eye,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Search,
  LogOut,
  User,
  CheckCircle2,
  XCircle,
  CalendarDays,
  Download,
  MessageCircle,
  Filter,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "../../store/AuthContext";
import { usePedidos } from "../../store/PedidosContext";
import { catalogo } from "../../data/catalogo";
import logo from "../../assets/images/logo.png";
import fondo from "../../assets/images/fondo.png";
import type { EstadoPedido, Pedido, Product } from "../../types";

const POR_PAGINA = 5;

type Periodo = "hoy" | "7" | "30" | "todos";

interface Filtros {
  numero: string;
  estado: "todos" | EstadoPedido;
  periodo: Periodo;
}

const FILTROS_INICIALES: Filtros = { numero: "", estado: "todos", periodo: "30" };

interface Linea {
  producto: Product;
  cantidad: number;
}

const ESTADOS: Record<
  EstadoPedido,
  {
    texto: string;
    titulo: string;
    detalle: string;
    chip: string;
    caja: string;
    icono: LucideIcon;
    colorIcono: string;
  }
> = {
  completado: {
    texto: "Completado",
    titulo: "Pedido Completado",
    detalle: "Listo para retiro en tienda",
    chip: "bg-emerald-100 text-emerald-700",
    caja: "bg-emerald-100",
    icono: CheckCircle2,
    colorIcono: "text-emerald-600",
  },
  pendiente: {
    texto: "Pendiente",
    titulo: "Pedido Pendiente",
    detalle: "Prepáralo para el horario de retiro",
    chip: "bg-orange-100 text-orange-700",
    caja: "bg-orange-100",
    icono: Clock,
    colorIcono: "text-orange-500",
  },
  cancelado: {
    texto: "Cancelado",
    titulo: "Pedido Cancelado",
    detalle: "No se realizará el retiro",
    chip: "bg-red-100 text-red-600",
    caja: "bg-red-100",
    icono: XCircle,
    colorIcono: "text-red-500",
  },
};

/* ---------- Utilidades ---------- */

function formato(n: number): string {
  return `$${n.toLocaleString("es-CL")}`;
}

function dos(n: number): string {
  return String(n).padStart(2, "0");
}

function fechaHora(ms: number): string {
  const d = new Date(ms);
  return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()} - ${dos(
    d.getHours()
  )}:${dos(d.getMinutes())}`;
}

function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

// Momento en que se creó el pedido (los antiguos solo tienen la fecha)
function momento(p: Pedido): number {
  return new Date(p.creado ?? `${p.fecha}T00:00`).getTime();
}

// Cualquier estado desconocido se trata como pendiente
function estadoDe(p: Pedido): EstadoPedido {
  return p.estado === "completado" || p.estado === "cancelado" ? p.estado : "pendiente";
}

function lineasDe(p: Pedido): Linea[] {
  return p.items.flatMap((it) => {
    const producto = catalogo.find((c) => c.id === it.productoId);
    return producto ? [{ producto, cantidad: it.cantidad }] : [];
  });
}

function totalDe(p: Pedido, lineas: Linea[]): number {
  return p.total ?? lineas.reduce((acc, l) => acc + l.producto.precio * l.cantidad, 0);
}

// Límites del período actual y del período anterior (de la misma duración)
function limites(periodo: Periodo): { desde: number; antes: number } | null {
  if (periodo === "todos") return null;
  const dias = periodo === "hoy" ? 1 : Number(periodo);
  const hoy = new Date();
  const inicio = (n: number) =>
    new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - n).getTime();
  return { desde: inicio(dias - 1), antes: inicio(2 * dias - 1) };
}

function contar(lista: Pedido[]) {
  return {
    total: lista.length,
    completados: lista.filter((p) => estadoDe(p) === "completado").length,
    pendientes: lista.filter((p) => estadoDe(p) === "pendiente").length,
    cancelados: lista.filter((p) => estadoDe(p) === "cancelado").length,
  };
}

// Variación porcentual contra el período anterior (null si no hay con qué comparar)
function variacion(actual: number, previo: number): number | null {
  if (previo === 0) return null;
  return Math.round(((actual - previo) / previo) * 100);
}

// Páginas a mostrar: 1 … 4 5 6 … 10
function paginasVisibles(actual: number, total: number): (number | "…")[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);

  const numeros = [...new Set([1, total, actual - 1, actual, actual + 1])]
    .filter((n) => n >= 1 && n <= total)
    .sort((a, b) => a - b);

  const resultado: (number | "…")[] = [];
  numeros.forEach((n, i) => {
    if (i > 0 && n - numeros[i - 1] > 1) resultado.push("…");
    resultado.push(n);
  });
  return resultado;
}

function linkWhatsapp(p: Pedido): string | null {
  if (!p.telefono) return null;
  const mensaje = `Hola ${p.cliente ?? ""}, tu pedido #${p.id} ya está listo para retiro en O’ndeTioMauri.`;
  return `https://wa.me/56${p.telefono}?text=${encodeURIComponent(mensaje)}`;
}

// Descarga un comprobante simple en texto plano
function descargarComprobante(p: Pedido, lineas: Linea[], total: number) {
  const filas = lineas.map(
    (l) => `${l.cantidad} x ${l.producto.nombre} - ${formato(l.producto.precio * l.cantidad)}`
  );

  const texto = [
    "O’ndeTioMauri - Comprobante de pedido",
    "=====================================",
    `Pedido: #${p.id}`,
    `Fecha: ${fechaHora(momento(p))}`,
    `Cliente: ${p.cliente ?? "-"}`,
    `Teléfono: ${p.telefono ? "+56 " + p.telefono : "-"}`,
    `Retiro: ${p.retiro ? fechaHora(new Date(p.retiro).getTime()) : "En tienda"}`,
    `Estado: ${ESTADOS[estadoDe(p)].texto}`,
    "",
    "Productos",
    "---------",
    ...filas,
    "",
    `TOTAL: ${formato(total)}`,
    p.pago ? `Pago: ${p.pago.medio} •••• ${p.pago.tarjeta} (aut. ${p.pago.autorizacion})` : "",
  ].join("\n");

  const blob = new Blob([texto], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = `pedido-${p.id}.txt`;
  enlace.click();
  URL.revokeObjectURL(url);
}

/* ---------- Ventana de detalle ---------- */

interface ModalProps {
  pedido: Pedido;
  onCerrar: () => void;
  onCompletar: () => void;
  onCancelar: () => void;
}

function ModalDetalle({ pedido, onCerrar, onCompletar, onCancelar }: ModalProps) {
  const estado = estadoDe(pedido);
  const info = ESTADOS[estado];
  const Icono = info.icono;
  const lineas = lineasDe(pedido);
  const total = totalDe(pedido, lineas);
  const wsp = estado === "completado" ? linkWhatsapp(pedido) : null;

  // Escape cierra la ventana
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [onCerrar]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onCerrar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Detalle del pedido ${pedido.id}`}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="font-serif text-xl font-bold text-[#452080]">
            Detalle del Pedido #{pedido.id}
          </h2>
          <button
            onClick={onCerrar}
            aria-label="Cerrar detalle"
            className="rounded-full p-1 text-[#452080] hover:bg-[#ede4fa]"
          >
            <X size={20} />
          </button>
        </div>

        <div className={`flex items-center gap-3 px-5 py-3 ${info.caja}`}>
          <Icono size={32} className={info.colorIcono} />
          <div>
            <p className="font-semibold text-slate-900">{info.titulo}</p>
            <p className="text-xs text-slate-700">{info.detalle}</p>
          </div>
        </div>

        <div className="space-y-4 p-5 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-start gap-2">
              <CalendarDays size={22} className="text-[#452080]" />
              <div>
                <p className="text-xs text-slate-500">Fecha</p>
                <p className="font-semibold">{fechaHora(momento(pedido))}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Store size={22} className="text-[#452080]" />
              <div>
                <p className="text-xs text-slate-500">Retiro</p>
                <p className="font-semibold">
                  {pedido.retiro ? fechaHora(new Date(pedido.retiro).getTime()) : "En tienda"}
                </p>
              </div>
            </div>
          </div>

          {(pedido.cliente || pedido.telefono) && (
            <div className="flex items-start gap-2">
              <User size={22} className="text-[#452080]" />
              <div>
                <p className="text-xs text-slate-500">Cliente</p>
                <p className="font-semibold">{pedido.cliente}</p>
                {pedido.telefono && <p className="text-slate-600">+56 {pedido.telefono}</p>}
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 flex items-center gap-2 font-semibold text-[#452080]">
              <Package size={20} /> Productos
            </p>
            <ul className="divide-y divide-slate-200">
              {lineas.map((l) => (
                <li key={l.producto.id} className="flex items-center gap-3 py-2">
                  <img
                    src={l.producto.img}
                    alt=""
                    className="h-11 w-11 rounded-md bg-[#ede4fa] object-contain"
                  />
                  <div className="flex-1">
                    <p className="font-semibold">{l.producto.nombre}</p>
                    <p className="text-xs text-slate-500">{l.cantidad} un.</p>
                  </div>
                  <span className="font-semibold">
                    {formato(l.producto.precio * l.cantidad)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 pt-3">
            <span className="font-semibold">Total del pedido</span>
            <span className="text-2xl font-bold text-[#452080]">{formato(total)}</span>
          </div>

          <div className="space-y-2">
            {estado === "pendiente" && (
              <>
                <button
                  onClick={onCompletar}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#ffc83d] py-2.5 font-semibold text-slate-900 hover:brightness-95"
                >
                  <Check size={18} /> Marcar como completado
                </button>
                <button
                  onClick={onCancelar}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-red-300 py-2 font-semibold text-red-600 hover:bg-red-50"
                >
                  <X size={18} /> Cancelar pedido
                </button>
              </>
            )}

            {wsp && (
              <a
                href={wsp}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-green-600 py-2.5 font-semibold text-white hover:bg-green-700"
              >
                <MessageCircle size={18} /> Avisar por WhatsApp
              </a>
            )}

            <button
              onClick={() => descargarComprobante(pedido, lineas, total)}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[#452080] py-2 font-semibold text-[#452080] hover:bg-[#ede4fa]"
            >
              <Download size={18} /> Descargar comprobante
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Página ---------- */

function Admin() {
  const navigate = useNavigate();
  const { cerrarSesion } = useAuth();
  const { pedidos, cambiarEstado } = usePedidos();

  const [busqueda, setBusqueda] = useState("");
  // "borrador" es lo que se escribe en los filtros; "filtros" es lo ya aplicado
  const [borrador, setBorrador] = useState<Filtros>(FILTROS_INICIALES);
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_INICIALES);
  const [pagina, setPagina] = useState(1);
  const [seleccionadoId, setSeleccionadoId] = useState<number | null>(null);

  // Pedidos del período + conteos actuales y del período anterior
  const { delPeriodo, actual, previo } = useMemo(() => {
    const ordenados = [...pedidos].sort((a, b) => momento(b) - momento(a));
    const l = limites(filtros.periodo);

    if (!l) return { delPeriodo: ordenados, actual: contar(ordenados), previo: null };

    const actuales = ordenados.filter((p) => momento(p) >= l.desde);
    const previos = ordenados.filter((p) => momento(p) >= l.antes && momento(p) < l.desde);
    return { delPeriodo: actuales, actual: contar(actuales), previo: contar(previos) };
  }, [pedidos, filtros.periodo]);

  const lista = useMemo(() => {
    const numero = filtros.numero.trim().replace(/^#/, "");
    const q = normalizar(busqueda.trim()).replace(/^#/, "");

    return delPeriodo.filter((p) => {
      if (filtros.estado !== "todos" && estadoDe(p) !== filtros.estado) return false;
      if (numero && !String(p.id).includes(numero)) return false;

      if (q) {
        const enProductos = lineasDe(p).some((l) =>
          normalizar(l.producto.nombre).includes(q)
        );
        const coincide =
          String(p.id).includes(q) ||
          normalizar(p.cliente ?? "").includes(q) ||
          enProductos;
        if (!coincide) return false;
      }
      return true;
    });
  }, [delPeriodo, filtros.estado, filtros.numero, busqueda]);

  const totalPaginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const inicio = (paginaActual - 1) * POR_PAGINA;
  const visibles = lista.slice(inicio, inicio + POR_PAGINA);

  const seleccionado = pedidos.find((p) => p.id === seleccionadoId) ?? null;

  const hayFiltros =
    filtros.numero !== "" ||
    filtros.estado !== "todos" ||
    filtros.periodo !== FILTROS_INICIALES.periodo;

  const aplicar = (e: FormEvent) => {
    e.preventDefault();
    setFiltros(borrador);
    setPagina(1);
  };

  const limpiar = () => {
    setBorrador(FILTROS_INICIALES);
    setFiltros(FILTROS_INICIALES);
    setPagina(1);
  };

  const cambiarBusqueda = (valor: string) => {
    setBusqueda(valor);
    setPagina(1);
  };

  const completar = (id: number) => cambiarEstado(id, "completado");

  const cancelar = (id: number) => {
    if (window.confirm(`¿Seguro que quieres cancelar el pedido #${id}?`)) {
      cambiarEstado(id, "cancelado");
    }
  };

  const salir = () => {
    cerrarSesion();
    navigate("/");
  };

  const tarjetas = [
    { titulo: "Total de pedidos", clave: "total", icono: ShoppingCart, color: "bg-[#ede4fa] text-[#452080]" },
    { titulo: "Pedidos completados", clave: "completados", icono: Check, color: "bg-emerald-400 text-white" },
    { titulo: "Pendientes", clave: "pendientes", icono: Clock, color: "bg-orange-400 text-white" },
    { titulo: "Cancelados", clave: "cancelados", icono: X, color: "bg-red-500 text-white" },
  ] as const;

  const campoFiltro =
    "flex items-center gap-2 rounded-full border border-[#6c3fc5] bg-white px-3 py-1.5 text-sm text-[#452080]";

  return (
    <div
      className="min-h-screen"
      style={{ backgroundImage: `url(${fondo})`, backgroundSize: "480px auto" }}
    >
      {/* Header */}
      <header className="bg-gradient-to-r from-[#ede4fa] to-[#6c3fc5] px-6 py-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6">
          <Link to="/" className="flex shrink-0 items-center" aria-label="Ir a la tienda">
            <img src={logo} alt="Logo O’ndeTioMauri" className="h-14 w-14 object-contain" />
            <span className="hidden font-serif text-2xl font-extrabold text-slate-900 sm:block">
              O’ndeTio<span className="text-yellow-500">Mauri</span>
            </span>
          </Link>

          <div
            role="search"
            className="flex max-w-xl flex-1 items-center rounded-full bg-[#ede4fa] py-1 pl-5 pr-1"
          >
            <input
              type="text"
              value={busqueda}
              onChange={(e) => cambiarBusqueda(e.target.value)}
              placeholder="Buscar pedido, producto"
              aria-label="Buscar pedidos por número, cliente o producto"
              className="w-full bg-transparent text-center outline-none placeholder:text-slate-800"
            />
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ffc83d] text-white">
              <Search size={20} />
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-4 text-white">
            <span className="flex items-center gap-2 font-semibold">
              <User size={26} className="text-[#ffc83d]" />
              <span className="hidden sm:block">Administrador</span>
            </span>
            <button
              onClick={salir}
              aria-label="Cerrar sesión"
              className="text-[#ffc83d] hover:text-white"
            >
              <LogOut size={26} />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-4">

        {/* Banner de retiro */}
        <section className="mb-4 flex items-center justify-center gap-3 rounded-full bg-[#ffc83d] px-5 py-2 text-center font-semibold text-slate-900">
          <Store size={26} />
          <span>Retiro en tienda Lun-Vie 08:00 - 21:00 | Sáb 10:00 - 18:00</span>
        </section>

        <div className="grid gap-5 lg:grid-cols-[190px_1fr]">

          {/* Columna izquierda */}
          <aside className="flex flex-col gap-4">
            <nav className="overflow-hidden rounded-2xl bg-[#ede4fa]">
              <p className="flex items-center gap-2 bg-[#452080] px-4 py-3 font-semibold text-white">
                <Settings size={24} /> Panel admin
              </p>
              <ul className="space-y-1 p-2 text-sm">
                <li>
                  <span className="flex items-center gap-2 rounded-lg bg-[#ffd36b] px-3 py-2 font-semibold text-[#452080]">
                    <ClipboardList size={22} /> Pedidos
                  </span>
                </li>
                {[
                  { texto: "Productos", icono: Package },
                  { texto: "Reportes", icono: TrendingUp },
                  { texto: "Configuración", icono: Settings },
                ].map(({ texto, icono: Icono }) => (
                  <li key={texto}>
                    <span
                      aria-disabled="true"
                      className="flex cursor-not-allowed items-center gap-2 rounded-lg px-3 py-2 font-semibold text-[#452080] opacity-60"
                    >
                      <Icono size={22} /> {texto}
                      <span className="ml-auto rounded-full bg-white px-1.5 text-[10px] font-bold">
                        Pronto
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="hidden rounded-2xl bg-[#ede4fa] p-5 text-center lg:block">
              <img src={logo} alt="" className="mx-auto h-28 w-28 object-contain" />
              <p className="mt-2 font-semibold text-[#452080]">
                Tu supermercado de confianza
              </p>
            </div>
          </aside>

          {/* Contenido */}
          <main className="min-w-0">

            {/* Banner */}
            <div className="mb-4 flex items-center gap-5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#452080] via-[#5b2fa8] to-[#b69be8] p-5 text-white">
              <PackageCheck size={72} className="shrink-0" strokeWidth={1.5} />
              <div className="flex-1">
                <h1 className="font-serif text-3xl font-bold">Gestión de pedidos</h1>
                <p className="text-sm font-semibold">
                  Revisa los productos, el total y la información de tu compra
                </p>
              </div>
              <img
                src={logo}
                alt=""
                className="hidden h-24 w-24 shrink-0 object-contain md:block"
              />
            </div>

            {/* Resumen */}
            <section className="mb-4 grid grid-cols-2 gap-y-3 rounded-2xl border border-slate-700 bg-white p-4 lg:grid-cols-4 lg:divide-x lg:divide-slate-700">
              {tarjetas.map(({ titulo, clave, icono: Icono, color }) => {
                const v = previo ? variacion(actual[clave], previo[clave]) : null;
                return (
                  <div key={titulo} className="flex flex-col items-center gap-1 px-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#452080]">
                      <span className={`flex h-8 w-8 items-center justify-center rounded-full ${color}`}>
                        <Icono size={18} />
                      </span>
                      {titulo}
                    </div>
                    <p className="text-2xl font-bold text-[#452080]">{actual[clave]}</p>
                    <p
                      className={
                        "text-xs font-semibold " +
                        (v === null
                          ? "text-slate-400"
                          : v >= 0
                          ? "text-green-600"
                          : "text-red-500")
                      }
                      title="Comparado con el período anterior"
                    >
                      {v === null ? "—" : `${v > 0 ? "+" : ""}${v} %`}
                    </p>
                  </div>
                );
              })}
            </section>

            {/* Filtros */}
            <form
              onSubmit={aplicar}
              className="mb-4 rounded-2xl border border-slate-700 bg-[#ede4fa] p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="flex items-center gap-2 font-semibold text-[#452080]">
                  <Filter size={26} /> Filtros pedidos
                </p>
                {hayFiltros && (
                  <button
                    type="button"
                    onClick={limpiar}
                    className="text-xs font-semibold text-[#6c3fc5] underline"
                  >
                    Limpiar filtros
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className={`${campoFiltro} min-w-44 flex-1`}>
                  <Search size={18} />
                  <input
                    value={borrador.numero}
                    onChange={(e) => setBorrador({ ...borrador, numero: e.target.value })}
                    placeholder="Buscar por N° de pedido"
                    aria-label="Buscar por número de pedido"
                    className="w-full bg-transparent outline-none placeholder:text-[#452080]/70"
                  />
                </label>

                <div className={`${campoFiltro} relative`}>
                  <select
                    value={borrador.estado}
                    onChange={(e) =>
                      setBorrador({ ...borrador, estado: e.target.value as Filtros["estado"] })
                    }
                    aria-label="Estado del pedido"
                    className="appearance-none bg-transparent pr-6 outline-none"
                  >
                    <option value="todos">Todos los estados</option>
                    <option value="pendiente">Pendiente</option>
                    <option value="completado">Completado</option>
                    <option value="cancelado">Cancelado</option>
                  </select>
                  <ChevronDown size={16} className="pointer-events-none absolute right-3" />
                </div>

                <div className={`${campoFiltro} relative`}>
                  <CalendarDays size={18} />
                  <select
                    value={borrador.periodo}
                    onChange={(e) =>
                      setBorrador({ ...borrador, periodo: e.target.value as Periodo })
                    }
                    aria-label="Período"
                    className="appearance-none bg-transparent pr-6 outline-none"
                  >
                    <option value="hoy">Por fecha: hoy</option>
                    <option value="7">Por fecha: últimos 7 días</option>
                    <option value="30">Por fecha: últimos 30 días</option>
                    <option value="todos">Por fecha: todos</option>
                  </select>
                  <ChevronDown size={16} className="pointer-events-none absolute right-3" />
                </div>

                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-full bg-[#452080] px-5 py-1.5 text-sm font-semibold text-white hover:bg-[#6c3fc5]"
                >
                  <SlidersHorizontal size={18} /> Aplicar
                </button>
              </div>
            </form>

            {/* Tabla */}
            <section className="overflow-hidden rounded-2xl border border-slate-700 bg-white">
              {visibles.length === 0 ? (
                <div className="p-10 text-center text-slate-700">
                  {pedidos.length === 0
                    ? "Aún no hay pedidos. Aparecerán aquí cuando un cliente complete un pago."
                    : "No hay pedidos que coincidan con la búsqueda o los filtros."}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-center text-sm text-[#452080]">
                    <thead>
                      <tr className="bg-[#452080] text-white">
                        <th className="px-3 py-3 font-semibold">N° pedido</th>
                        <th className="px-3 py-3 font-semibold">Fecha y hora</th>
                        <th className="px-3 py-3 font-semibold">Cliente</th>
                        <th className="px-3 py-3 font-semibold">Productos</th>
                        <th className="px-3 py-3 font-semibold">Total</th>
                        <th className="px-3 py-3 font-semibold">Estado</th>
                        <th className="px-3 py-3 font-semibold">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibles.map((p) => {
                        const info = ESTADOS[estadoDe(p)];
                        const lineas = lineasDe(p);
                        const total = totalDe(p, lineas);
                        const miniaturas = lineas.slice(0, 2);
                        const extra = lineas.length - miniaturas.length;

                        return (
                          <tr key={p.id} className="border-b border-slate-100 last:border-0">
                            <td className="px-3 py-3 font-semibold">#{p.id}</td>
                            <td className="px-3 py-3">{fechaHora(momento(p))}</td>
                            <td className="px-3 py-3 font-semibold">{p.cliente ?? "—"}</td>
                            <td className="px-3 py-3">
                              <div className="flex items-center justify-center gap-1.5">
                                {miniaturas.map((l) => (
                                  <img
                                    key={l.producto.id}
                                    src={l.producto.img}
                                    alt={l.producto.nombre}
                                    title={l.producto.nombre}
                                    className="h-7 w-7 rounded-md bg-[#ede4fa] object-contain"
                                  />
                                ))}
                                {extra > 0 && (
                                  <span className="rounded-md bg-[#ede4fa] px-1.5 py-0.5 text-xs font-semibold">
                                    +{extra}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-3 py-3 font-semibold">{formato(total)}</td>
                            <td className="px-3 py-3">
                              <span
                                className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${info.chip}`}
                              >
                                {info.texto}
                              </span>
                            </td>
                            <td className="px-3 py-3">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => setSeleccionadoId(p.id)}
                                  aria-label={`Ver detalle del pedido ${p.id}`}
                                  className="flex h-7 w-8 items-center justify-center rounded-lg bg-[#ede4fa] hover:bg-[#d9c9f5]"
                                >
                                  <Eye size={16} />
                                </button>
                                <button
                                  onClick={() => descargarComprobante(p, lineas, total)}
                                  className="flex h-7 items-center gap-1 rounded-lg bg-[#ede4fa] px-2 text-xs hover:bg-[#d9c9f5]"
                                >
                                  <Download size={14} /> Comprobante
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Pie: contador + paginación */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-900">
              <span className="font-semibold">
                Mostrando {lista.length === 0 ? 0 : inicio + 1} - {inicio + visibles.length} de{" "}
                {lista.length} pedidos
              </span>

              {totalPaginas > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPagina(Math.max(1, paginaActual - 1))}
                    disabled={paginaActual === 1}
                    aria-label="Página anterior"
                    className="flex h-7 w-8 items-center justify-center rounded-lg bg-[#452080] text-white disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {paginasVisibles(paginaActual, totalPaginas).map((n, i) =>
                    n === "…" ? (
                      <span key={`puntos-${i}`} className="px-1 font-semibold">
                        …
                      </span>
                    ) : (
                      <button
                        key={n}
                        onClick={() => setPagina(n)}
                        className={
                          "h-7 min-w-8 rounded-lg px-2 font-semibold " +
                          (n === paginaActual
                            ? "bg-[#452080] text-white"
                            : "bg-[#ede4fa] text-[#452080] hover:bg-[#d9c9f5]")
                        }
                      >
                        {n}
                      </button>
                    )
                  )}

                  <button
                    onClick={() => setPagina(Math.min(totalPaginas, paginaActual + 1))}
                    disabled={paginaActual === totalPaginas}
                    aria-label="Página siguiente"
                    className="flex h-7 w-8 items-center justify-center rounded-lg bg-[#452080] text-white disabled:opacity-40"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      {seleccionado && (
        <ModalDetalle
          pedido={seleccionado}
          onCerrar={() => setSeleccionadoId(null)}
          onCompletar={() => completar(seleccionado.id)}
          onCancelar={() => cancelar(seleccionado.id)}
        />
      )}
    </div>
  );
}

export default Admin;