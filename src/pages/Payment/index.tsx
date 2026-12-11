import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router";
import {
  Store,
  ShoppingCart,
  CreditCard,
  Landmark,
  Wallet,
  Lock,
  CheckCircle2,
  ArrowLeft,
  type LucideIcon,
} from "lucide-react";
import { useCart } from "../../store/CartContext";
import { useAuth } from "../../store/AuthContext";
import { usePedidos } from "../../store/PedidosContext";
import { aISO, horaTexto } from "../../utils/fechas";
import type { Pedido, PedidoPago } from "../../types";
import ModalWebpay from "./ModalWebpay";

type MedioPago = "credito" | "debito" | "prepago";

const MEDIOS: Record<MedioPago, { label: string; icono: LucideIcon }> = {
  credito: { label: "Tarjeta de crédito", icono: CreditCard },
  debito: { label: "Tarjeta de débito (Redcompra)", icono: Landmark },
  prepago: { label: "Tarjeta prepago", icono: Wallet },
};

const MIN_PREPARACION = 60; // minutos que necesita el local para armar el pedido

function formato(n: number): string {
  return `$${n.toLocaleString("es-CL")}`;
}

// Horario del local: Lun-Vie 08:00-21:00, Sáb 10:00-18:00, Dom cerrado
function horarioDelDia(d: Date): { abre: number; cierra: number } | null {
  const dia = d.getDay();
  if (dia === 0) return null;
  if (dia === 6) return { abre: 10, cierra: 18 };
  return { abre: 8, cierra: 21 };
}

// Horas de retiro cada 30 min, respetando el tiempo de preparación
function horasDisponibles(fecha: Date, ahora: Date): string[] {
  const horario = horarioDelDia(fecha);
  if (!horario) return [];

  const limite = new Date(ahora.getTime() + MIN_PREPARACION * 60000);
  const horas: string[] = [];

  for (let min = horario.abre * 60; min <= horario.cierra * 60 - 30; min += 30) {
    const slot = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
    slot.setHours(Math.floor(min / 60), min % 60, 0, 0);
    if (slot >= limite) horas.push(horaTexto(slot));
  }
  return horas;
}

// Próximos días en los que se puede retirar
function proximosDias(ahora: Date, cantidad = 7): Date[] {
  const dias: Date[] = [];
  for (let i = 0; dias.length < cantidad && i < 14; i++) {
    const d = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + i);
    if (horasDisponibles(d, ahora).length > 0) dias.push(d);
  }
  return dias;
}

function etiquetaDia(d: Date, ahora: Date): string {
  const manana = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1);
  if (aISO(d) === aISO(ahora)) return "Hoy";
  if (aISO(d) === aISO(manana)) return "Mañana";
  return d.toLocaleDateString("es-CL", { weekday: "short", day: "2-digit", month: "2-digit" });
}

function textoRetiro(retiro: string): string {
  return new Date(retiro).toLocaleString("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Seccion({ numero, titulo, children }: { numero: number; titulo: string; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl bg-[#ede4fa]">
      <div className="flex items-center gap-3 bg-[#452080] px-5 py-3 text-white">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#ffc83d] text-sm font-bold text-slate-900">
          {numero}
        </span>
        <h2 className="font-serif text-lg font-bold">{titulo}</h2>
      </div>
      <div className="space-y-3 p-5">{children}</div>
    </section>
  );
}

function Payment() {
  const { items, subtotal, vaciar } = useCart();
  const { usuario } = useAuth();
  const { crearPedido } = usePedidos();

  const [ahora] = useState(() => new Date());
  const dias = useMemo(() => proximosDias(ahora), [ahora]);

  const [nombre, setNombre] = useState(usuario?.nombre ?? "");
  const [telefono, setTelefono] = useState(usuario?.telefono ?? "");
  const [dia, setDia] = useState(dias[0] ? aISO(dias[0]) : "");
  const [hora, setHora] = useState("");
  const [medio, setMedio] = useState<MedioPago>("credito");
  const [error, setError] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [confirmado, setConfirmado] = useState<Pedido | null>(null);

  const diaElegido = dias.find((d) => aISO(d) === dia);
  const horas = diaElegido ? horasDisponibles(diaElegido, ahora) : [];

  const descuentos = 0;
  const total = subtotal - descuentos;

  const elegirDia = (iso: string) => {
    setDia(iso);
    setHora("");
  };

  const abrirWebpay = (e: FormEvent) => {
    e.preventDefault();

    if (nombre.trim().length < 2) {
      setError("Ingresa el nombre de quien retira.");
      return;
    }
    if (!/^9\d{8}$/.test(telefono)) {
      setError("Ingresa un celular válido de 9 dígitos, por ejemplo 945678345.");
      return;
    }
    if (!dia || !hora) {
      setError("Elige el día y la hora de retiro.");
      return;
    }

    setError("");
    setModalAbierto(true);
  };

  const alAprobar = (pago: PedidoPago) => {
    if (!usuario) return;

    const pedido = crearPedido({
      usuario,
      nombre: nombre.trim(),
      telefono,
      items,
      total,
      retiro: `${dia}T${hora}`,
      pago,
    });

    setConfirmado(pedido);
    setModalAbierto(false);
    vaciar();
  };

  // --- Pantalla de confirmación ---
  if (confirmado) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-10">
        <div className="rounded-2xl bg-[#ede4fa] p-8 text-center">
          <CheckCircle2 size={64} className="mx-auto text-green-600" />
          <h1 className="mt-3 font-serif text-3xl font-bold text-[#452080]">¡Pago exitoso!</h1>
          <p className="mt-1 text-slate-700">
            Tu pedido <strong>#{confirmado.id}</strong> fue recibido.
          </p>

          <dl className="mx-auto mt-6 max-w-sm space-y-2 rounded-xl bg-white p-4 text-left text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Retiro</dt>
              <dd className="text-right font-semibold capitalize">
                {confirmado.retiro ? textoRetiro(confirmado.retiro) : ""}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Total pagado</dt>
              <dd className="font-semibold">{formato(confirmado.total ?? 0)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Medio de pago</dt>
              <dd className="text-right">
                {confirmado.pago?.medio} •••• {confirmado.pago?.tarjeta}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">N° de autorización</dt>
              <dd>{confirmado.pago?.autorizacion}</dd>
            </div>
          </dl>

          <p className="mt-4 text-sm text-slate-700">
            Te avisaremos por WhatsApp al +56 {confirmado.telefono} cuando esté listo.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/repetir-compras"
              className="rounded-lg bg-[#452080] px-6 py-2.5 font-semibold text-white hover:bg-[#6c3fc5]"
            >
              Ver mis pedidos
            </Link>
            <Link
              to="/productos"
              className="rounded-lg border border-[#452080] bg-white px-6 py-2.5 font-semibold text-[#452080] hover:bg-[#ffc83d]"
            >
              Seguir comprando
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // --- Carrito vacío ---
  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-10">
        <div className="rounded-2xl bg-[#ede4fa] p-10 text-center text-slate-700">
          <p className="mb-4">No hay productos en tu carrito.</p>
          <Link
            to="/productos"
            className="rounded-lg bg-[#452080] px-6 py-2.5 font-semibold text-white hover:bg-[#6c3fc5]"
          >
            Ver productos
          </Link>
        </div>
      </main>
    );
  }

  const campo =
    "w-full rounded-lg border border-[#6c3fc5] bg-white px-3 py-2 text-sm outline-none";

  return (
    <main className="mx-auto max-w-6xl px-6 py-6">

      {/* Banner retiro */}
      <section className="mb-6 flex items-center justify-center gap-3 rounded-full bg-[#ffc83d] px-5 py-2 text-center font-semibold text-slate-900">
        <Store size={26} />
        <span>Retiro en tienda Lun-Vie 08:00 - 21:00 | Sáb 10:00 - 18:00</span>
      </section>

      {/* Título */}
      <div className="mb-6 flex items-center gap-5 px-2">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#452080] text-white">
          <CreditCard size={32} />
        </div>
        <div>
          <h1 className="font-serif text-4xl font-bold text-slate-900">Pago</h1>
          <p className="text-slate-800">Confirma tus datos y paga de forma segura con Webpay</p>
        </div>
      </div>

      <form onSubmit={abrirWebpay} className="grid gap-5 md:grid-cols-[1fr_340px]">

        {/* Columna izquierda */}
        <div className="flex flex-col gap-4">

          <Seccion numero={1} titulo="Quién retira">
            <label className="block text-sm">
              <span className="mb-1 block font-semibold text-slate-900">Nombre</span>
              <input
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                autoComplete="name"
                className={campo}
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-semibold text-slate-900">Teléfono (para avisarte por WhatsApp)</span>
              <div className="flex items-center gap-2 rounded-lg border border-[#6c3fc5] bg-white px-3 py-2">
                <span className="text-sm font-semibold">+56</span>
                <input
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value.replace(/\D/g, "").slice(0, 9))}
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="945678345"
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
            </label>
          </Seccion>

          <Seccion numero={2} titulo="Día y hora de retiro">
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-900">Día</p>
              <div className="flex flex-wrap gap-2">
                {dias.map((d) => {
                  const iso = aISO(d);
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => elegirDia(iso)}
                      className={
                        "rounded-lg border px-3 py-1.5 text-sm capitalize " +
                        (dia === iso
                          ? "border-[#452080] bg-[#452080] font-semibold text-white"
                          : "border-[#6c3fc5] bg-white hover:bg-[#ffc83d]")
                      }
                    >
                      {etiquetaDia(d, ahora)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-slate-900">Hora</p>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {horas.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHora(h)}
                    className={
                      "rounded-lg border py-1.5 text-sm " +
                      (hora === h
                        ? "border-[#452080] bg-[#452080] font-semibold text-white"
                        : "border-[#6c3fc5] bg-white hover:bg-[#ffc83d]")
                    }
                  >
                    {h}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-600">
                Necesitamos al menos {MIN_PREPARACION} minutos para preparar tu pedido.
              </p>
            </div>
          </Seccion>

          <Seccion numero={3} titulo="Medio de pago">
            <div className="space-y-2" role="radiogroup" aria-label="Medio de pago">
              {(Object.keys(MEDIOS) as MedioPago[]).map((m) => {
                const { label, icono: Icono } = MEDIOS[m];
                const activo = medio === m;
                return (
                  <label
                    key={m}
                    className={
                      "flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm " +
                      (activo
                        ? "border-[#452080] bg-white font-semibold"
                        : "border-transparent bg-white/60 hover:bg-white")
                    }
                  >
                    <input
                      type="radio"
                      name="medio"
                      checked={activo}
                      onChange={() => setMedio(m)}
                      className="accent-[#452080]"
                    />
                    <Icono size={20} className="text-[#452080]" />
                    <span>{label}</span>
                  </label>
                );
              })}
            </div>
            <p className="flex items-center gap-2 text-xs text-slate-600">
              <Lock size={14} />
              Pagarás a través de Webpay. Tus datos de tarjeta no se guardan.
            </p>
          </Seccion>
        </div>

        {/* Resumen */}
        <aside className="h-fit overflow-hidden rounded-2xl bg-[#ede4fa]">
          <div className="flex items-center gap-3 bg-[#452080] px-5 py-4 text-white">
            <ShoppingCart size={28} />
            <h2 className="font-serif text-xl font-bold">Resumen de compra</h2>
          </div>

          <div className="space-y-3 p-5 text-sm text-slate-900">
            <ul className="max-h-60 space-y-2 overflow-y-auto pr-1">
              {items.map((p) => (
                <li key={p.id} className="flex items-center gap-3">
                  <img src={p.img} alt="" className="h-10 w-10 rounded-md bg-white object-contain" />
                  <span className="flex-1">
                    {p.nombre}
                    <span className="block text-xs text-slate-600">
                      {p.cantidad} x {formato(p.precio)}
                    </span>
                  </span>
                  <span className="font-semibold">{formato(p.precio * p.cantidad)}</span>
                </li>
              ))}
            </ul>

            <hr className="border-t-2 border-[#452080]" />

            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-semibold">{formato(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Descuentos</span>
              <span className="font-semibold text-green-600">{formato(descuentos)}</span>
            </div>
            <div className="flex items-center justify-between text-lg">
              <span className="font-semibold">Total a pagar</span>
              <span className="text-xl font-bold">{formato(total)}</span>
            </div>

            {error && (
              <p role="alert" className="rounded-md bg-red-50 px-3 py-1.5 text-xs text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#ffc83d] py-2.5 font-semibold text-slate-900 hover:brightness-95"
            >
              <Lock size={18} />
              Pagar con Webpay
            </button>

            <Link
              to="/carrito"
              className="flex items-center justify-center gap-2 text-xs font-semibold text-[#452080] hover:underline"
            >
              <ArrowLeft size={14} />
              Volver al carrito
            </Link>
          </div>
        </aside>
      </form>

      {modalAbierto && (
        <ModalWebpay
          total={total}
          medio={MEDIOS[medio].label}
          onAprobado={alAprobar}
          onCerrar={() => setModalAbierto(false)}
        />
      )}
    </main>
  );
}

export default Payment;