
import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  Store,
  ClipboardList,
  CheckCircle2,
  CalendarDays,
  ShoppingCart,
  DollarSign,
  ArrowLeft,
  Info,
  Download,
} from "lucide-react";

import { catalogo } from "../../data/catalogo";
import { useAuth } from "../../store/AuthContext";
import { usePedidos } from "../../store/PedidosContext";
import { useCart } from "../../store/CartContext";

import type { Pedido } from "../../types";

function formato(n: number) {
  return `$${n.toLocaleString("es-CL")}`;
}

function formatearFecha(fecha: string) {
  const [y, m, d] = fecha.split("-");
  return `${d}/${m}/${y}`;
}

function DetallePedido() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { usuario } = useAuth();
  const { pedidos } = usePedidos();
  const { agregar } = useCart();

  const [agregado, setAgregado] = useState(false);

  // Buscar el pedido del usuario actual
  const pedido = pedidos.find(
    (p) =>
      p.id === Number(id) &&
      p.usuarioId === usuario?.id
  );

  if (!pedido) {
    return (
      <main className="mx-auto max-w-5xl p-10 text-center">
        <h1 className="text-2xl font-bold text-[#452080]">
          Pedido no encontrado
        </h1>
        <button
          onClick={() => navigate("/repetir-compras")}
          className="mt-5 rounded-full bg-[#452080] px-6 py-2 text-white"
        >
          Volver a mis pedidos
        </button>
      </main>
    );
  }

  const lineas = pedido.items.flatMap((item) => {
    const producto = catalogo.find(
      (p) => p.id === item.productoId
    );

    return producto
      ? [{
          producto,
          cantidad: item.cantidad,
          subtotal: producto.precio * item.cantidad,
        }]
      : [];
  });

  const subtotal = lineas.reduce(
    (acc, item) => acc + item.subtotal,
    0
  );

  const total = pedido.total ?? subtotal;

  const estadoTexto: Record<string, string> = {
    pendiente: "Pendiente",
    completado: "Completado",
    cancelado: "Cancelado",
  };

  const estado = pedido.estado ?? "pendiente";

  const repetirPedido = () => {
    lineas.forEach((item) =>
      agregar(item.producto, item.cantidad)
    );

    setAgregado(true);
  };

  return (
    <main className="mx-auto max-w-6xl px-6 py-6">

      {/* Banner de retiro */}
      <section className="mb-5 flex items-center justify-center gap-3 rounded-full bg-[#ffc83d] px-5 py-2 text-center font-semibold text-slate-900">
        <Store size={26} />
        <span>
          Retiro en tienda Lun-Vie 08:00 - 21:00 | Sáb 10:00 - 18:00
        </span>
      </section>

      <div className="grid gap-5 md:grid-cols-[220px_1fr]">

        {/* Menú lateral */}
        <aside className="flex flex-col gap-4">

          <div className="overflow-hidden rounded-2xl bg-[#ede4fa]">
            <div className="flex items-center justify-center gap-2 bg-[#452080] py-3 font-semibold text-white">
              <ClipboardList size={22} />
              Menú lateral
            </div>

            <div className="space-y-1 p-2 text-sm">
              <button
                onClick={() => navigate("/repetir-compras")}
                className="flex w-full items-center gap-2 rounded-md bg-[#ffc83d] px-3 py-2 text-left font-semibold"
              >
                <CalendarDays size={19} className="text-[#452080]" />
                Todos mis pedidos
              </button>

              <button
                onClick={() => navigate("/repetir-compras")}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 hover:bg-white/60"
              >
                <ShoppingCart size={19} className="text-[#452080]" />
                Compras frecuentes
              </button>
            </div>
          </div>

          {/* Compra rápida */}
          <div className="rounded-2xl bg-[#ede4fa] p-4 text-sm">
            <p className="mb-2 font-semibold text-[#452080]">
              Compra más rápido
            </p>

            <p className="text-xs text-[#6c3fc5]">
              Puedes volver a comprar todos los productos de este pedido.
            </p>
          </div>

        </aside>

        {/* Contenido principal */}
        <section>

          {/* Banner principal */}
          <div className="relative mb-4 flex min-h-32 items-center gap-5 overflow-hidden rounded-2xl bg-linear-to-r from-[#452080] to-[#a77be5] p-6 text-white">

            <ClipboardList size={65} className="shrink-0" />

            <div className="flex-1">
              <h1 className="font-serif text-3xl font-bold">
                Detalles de tu pedido
              </h1>
              <p className="text-sm font-semibold">
                Revisa los productos, el total y
                <br />
                la información de tu compra.
              </p>
            </div>

            <ShoppingCart
              size={65}
              className="hidden text-[#ffc83d] md:block"
            />
          </div>

          {/* Información del pedido y estado */}
          <div className="mb-3 grid gap-3 sm:grid-cols-[1.5fr_0.8fr]">

            <div className="grid grid-cols-3 items-center rounded-2xl border border-slate-300 bg-white p-3 text-center">

              <div>
                <CalendarDays className="mx-auto mb-1 text-[#452080]" size={21} />
                <p className="text-xs font-semibold text-[#452080]">
                  Fecha de compra
                </p>
                <p className="mt-1 text-sm">
                  {formatearFecha(pedido.fecha)}
                </p>
              </div>

              <div className="border-x border-slate-300">
                <ClipboardList className="mx-auto mb-1 text-[#452080]" size={21} />
                <p className="text-xs font-semibold text-[#452080]">
                  N° de pedido
                </p>
                <p className="mt-1 text-sm">
                  #{pedido.id}
                </p>
              </div>

              <div>
                <Store className="mx-auto mb-1 text-[#452080]" size={21} />
                <p className="text-xs font-semibold text-[#452080]">
                  Método de retiro
                </p>
                <p className="mt-1 text-xs sm:text-sm">
                  {pedido.retiro || "Retiro en tienda"}
                </p>
              </div>

            </div>

            <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-300 bg-white p-3">

              <CheckCircle2
                size={27}
                className={
                  estado === "completado"
                    ? "text-green-500"
                    : estado === "cancelado"
                    ? "text-red-500"
                    : "text-amber-500"
                }
              />

              <div>
                <p className="font-semibold text-[#452080]">
                  Estado
                </p>
                <span
                  className={`mt-1 inline-block rounded-lg px-3 py-1 text-sm font-semibold ${
                    estado === "completado"
                      ? "bg-emerald-100 text-emerald-700"
                      : estado === "cancelado"
                      ? "bg-red-100 text-red-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {estadoTexto[estado]}
                </span>
              </div>

            </div>
          </div>

          {/* Productos y resumen */}
          <div className="grid gap-3 lg:grid-cols-[1.5fr_0.8fr]">

            {/* Productos */}
            <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white">

              <div className="flex items-center gap-3 bg-[#452080] px-4 py-2 text-white">
                <ShoppingCart size={21} />
                <h2 className="font-semibold">
                  Productos de tu pedido ({lineas.length})
                </h2>
              </div>

              <div className="divide-y divide-slate-200 px-3">

                {lineas.map((item) => (
                  <div
                    key={item.producto.id}
                    className="flex items-center gap-2 py-3"
                  >
                    <img
                      src={item.producto.img}
                      alt={item.producto.nombre}
                      className="h-12 w-12 shrink-0 rounded-lg object-contain"
                    />

                    <p className="min-w-0 flex-1 text-xs sm:text-sm">
                      {item.producto.nombre}
                    </p>

                    <span className="rounded-lg bg-[#ede4fa] px-3 py-1 text-sm font-semibold text-[#452080]">
                      {item.cantidad}
                    </span>

                    <span className="hidden w-20 text-right text-xs text-[#6c3fc5] sm:block">
                      {formato(item.producto.precio)}
                    </span>

                    <span className="w-20 text-right text-sm font-semibold text-[#452080]">
                      {formato(item.subtotal)}
                    </span>
                  </div>
                ))}

              </div>
            </div>

            {/* Resumen */}
            <div className="h-fit overflow-hidden rounded-2xl border border-slate-300 bg-white">

              <div className="flex items-center gap-2 bg-[#ede4fa] px-4 py-2 text-[#452080]">
                <DollarSign size={22} />
                <h2 className="font-semibold">
                  Resumen de tu compra
                </h2>
              </div>

              <div className="space-y-3 p-4 text-xs">

                <div className="flex justify-between">
                  <span>Subtotal ({lineas.length} productos)</span>
                  <span className="font-semibold">{formato(subtotal)}</span>
                </div>

                <div className="flex justify-between">
                  <span>Descuentos</span>
                  <span className="text-green-600">$0</span>
                </div>

                <div className="flex justify-between">
                  <span>Costo de retiro</span>
                  <span>$0</span>
                </div>

                <div className="flex justify-between rounded-lg bg-[#452080] px-3 py-2 font-bold text-white">
                  <span>Total pagado</span>
                  <span>{formato(total)}</span>
                </div>

                <button
                  onClick={repetirPedido}
                  disabled={estado === "cancelado"}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#ffc83d] py-2 font-semibold text-slate-900 hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ShoppingCart size={18} />
                  {agregado ? "¡Agregado al carrito!" : "Agregar al carrito"}
                </button>

                <button
                  onClick={() => window.print()}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-[#452080] bg-[#ede4fa] py-2 font-semibold text-[#452080] hover:bg-white"
                >
                  <Download size={17} />
                  Descargar comprobante
                </button>

              </div>
            </div>

          </div>

          {/* Ayuda y volver */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#ede4fa] p-3">

            <button
              onClick={() => navigate("/repetir-compras")}
              className="flex items-center gap-2 rounded-full bg-[#452080] px-5 py-2 font-semibold text-white hover:brightness-110"
            >
              <ArrowLeft size={17} />
              Volver atrás
            </button>

            <div className="flex items-center gap-2 text-sm text-[#452080]">
              <Info size={22} />
              <span className="font-semibold">
                ¿Necesitas ayuda?
              </span>
              <span className="hidden text-xs sm:block">
                Contacta a nuestro equipo.
              </span>
            </div>

          </div>

        </section>
      </div>
    </main>
  );
}

export default DetallePedido;
