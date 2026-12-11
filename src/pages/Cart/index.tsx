import { Link } from "react-router";
import {
  Store,
  ShoppingCart,
  Minus,
  Plus,
  Trash2,
  ClipboardList,
  CreditCard,
  ShieldCheck,
  Truck,
  Leaf,
  Heart,
} from "lucide-react";
import { useCart } from "../../store/CartContext";

const formato = (n: number) => `$${n.toLocaleString("es-CL")}`;

function Cart() {
  const { items, cambiarCantidad, eliminar, vaciar, totalProductos, subtotal } =
    useCart();

  const descuentos = 0;
  const total = subtotal - descuentos;

  return (
    <main className="mx-auto max-w-5xl px-6 py-6">

      {/* Banner retiro */}
      <section className="mb-8 flex items-center justify-center gap-3 rounded-full bg-[#ffc83d] px-5 py-2 text-center font-semibold text-slate-900">
        <Store size={26} />
        <span>Retiro en tienda Lun-Vie 08:00 - 21:00 | Sáb 10:00 - 18:00</span>
      </section>

      {/* Título */}
      <div className="mb-6 flex items-center gap-5 px-4">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#452080] text-white">
          <ShoppingCart size={40} />
        </div>
        <div>
          <h1 className="font-serif text-4xl font-bold text-slate-900">Tu Carrito</h1>
          <p className="text-slate-800">Revisa tus productos antes de finalizar tu compra</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_340px]">

        {/* Lista de productos */}
        <section className="flex flex-col gap-3">
          {items.length === 0 && (
            <div className="rounded-2xl border border-black bg-white p-8 text-center text-slate-700">
              Tu carrito está vacío.
            </div>
          )}

          {items.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-4 rounded-2xl border border-black bg-white p-2 pr-4"
            >
              <img src={p.img} alt={p.nombre} className="h-16 w-20 object-contain" />

              <div className="flex-1">
                <p className="font-semibold text-slate-900">{p.nombre}</p>
                <p className="text-xs text-slate-600">{p.categoria}</p>
              </div>

              <p className="w-24 text-sm font-semibold">{formato(p.precio)} C/U</p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => cambiarCantidad(p.id, -1)}
                  className="flex h-6 w-6 items-center justify-center rounded-md bg-[#452080] text-white hover:bg-[#6c3fc5]"
                  aria-label="Disminuir cantidad"
                >
                  <Minus size={14} />
                </button>
                <span className="w-12 rounded-md bg-[#ede4fa] py-0.5 text-center text-sm">
                  {p.cantidad}
                </span>
                <button
                  onClick={() => cambiarCantidad(p.id, 1)}
                  className="flex h-6 w-6 items-center justify-center rounded-md bg-[#452080] text-white hover:bg-[#6c3fc5]"
                  aria-label="Aumentar cantidad"
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                onClick={() => eliminar(p.id)}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#452080] text-white hover:bg-red-600"
                aria-label={`Eliminar ${p.nombre}`}
              >
                <Trash2 size={22} />
              </button>
            </div>
          ))}

          <Link
            to="/productos"
            className="mt-3 w-fit rounded-lg bg-[#452080] px-6 py-3 font-semibold text-white hover:bg-[#6c3fc5]"
          >
            Seguir Comprando
          </Link>
        </section>

        {/* Resumen */}
        <aside className="h-fit overflow-hidden rounded-2xl bg-[#ede4fa]">
          <div className="flex items-center gap-3 bg-[#452080] px-5 py-4 text-white">
            <ClipboardList size={36} />
            <h2 className="font-serif text-xl font-bold">Resumen de compra</h2>
          </div>

          <div className="space-y-3 p-5 text-sm text-slate-900">
            <div className="flex justify-between">
              <span>Subtotal ({totalProductos} productos)</span>
              <span className="font-semibold">{formato(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Descuentos</span>
              <span className="font-semibold text-green-600">{formato(descuentos)}</span>
            </div>

            <hr className="border-t-2 border-[#452080]" />

            <div className="flex items-center justify-between text-lg">
              <span className="font-semibold">Total a pagar</span>
              <span className="text-xl font-bold">{formato(total)}</span>
            </div>

            <Link
              to="/pago"
              className={`flex items-center justify-center gap-2 rounded-lg bg-[#ffc83d] py-2 font-semibold text-slate-900 hover:brightness-95 ${
                items.length === 0 ? "pointer-events-none opacity-50" : ""
              }`}
            >
              <CreditCard size={20} />
              Continuar
            </Link>

            <div className="flex items-center gap-2 text-xs text-slate-600">
              <hr className="flex-1 border-[#452080]" />
              O
              <hr className="flex-1 border-[#452080]" />
            </div>

            <button
              onClick={vaciar}
              disabled={items.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#452080] py-2 font-semibold text-white hover:bg-[#6c3fc5] disabled:opacity-50"
            >
              <Trash2 size={18} />
              Vaciar carrito
            </button>
          </div>
        </aside>
      </div>

      {/* Banner garantías */}
      <section className="mt-6 flex flex-wrap items-center justify-around gap-4 rounded-full bg-[#ede4fa] px-7 py-3 text-sm text-slate-900">
        <div className="flex items-center gap-2"><ShieldCheck className="text-[#452080]" /> Compra segura</div>
        <div className="flex items-center gap-2"><Truck className="text-[#452080]" /> Retiro en tienda</div>
        <div className="flex items-center gap-2"><Leaf className="text-[#452080]" /> Productos frescos</div>
        <div className="flex items-center gap-2"><Heart className="text-[#452080]" /> Apoyando productos locales</div>
      </section>

    </main>
  );
}

export default Cart;