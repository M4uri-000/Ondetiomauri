import { useEffect, useRef, useState, type FormEvent } from "react";
import { Lock, X, Loader2, XCircle } from "lucide-react";
import type { PedidoPago } from "../../types";

interface Props {
  total: number;
  medio: string;
  onAprobado: (pago: PedidoPago) => void;
  onCerrar: () => void;
}

type Fase = "formulario" | "procesando" | "rechazado";

function venceValido(texto: string): boolean {
  const m = /^(\d{2})\/(\d{2})$/.exec(texto);
  if (!m) return false;
  const mes = Number(m[1]);
  const anio = 2000 + Number(m[2]);
  if (mes < 1 || mes > 12) return false;
  // Día 0 del mes siguiente = último día del mes de la tarjeta
  const finDeMes = new Date(anio, mes, 0, 23, 59, 59);
  return finDeMes >= new Date();
}

function ModalWebpay({ total, medio, onAprobado, onCerrar }: Props) {
  const [numero, setNumero] = useState("");
  const [vence, setVence] = useState("");
  const [cvv, setCvv] = useState("");
  const [error, setError] = useState("");
  const [fase, setFase] = useState<Fase>("formulario");
  const timer = useRef<number | null>(null);

  // Si se cierra el modal, cancela el pago en curso
  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  // Escape cierra el modal (salvo mientras se procesa)
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape" && fase !== "procesando") onCerrar();
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [fase, onCerrar]);

  const cambiarNumero = (valor: string) => {
    const digitos = valor.replace(/\D/g, "").slice(0, 16);
    setNumero(digitos.replace(/(.{4})/g, "$1 ").trim());
  };

  const cambiarVence = (valor: string) => {
    const digitos = valor.replace(/\D/g, "").slice(0, 4);
    setVence(digitos.length > 2 ? `${digitos.slice(0, 2)}/${digitos.slice(2)}` : digitos);
  };

  const pagar = (e: FormEvent) => {
    e.preventDefault();
    const digitos = numero.replace(/\s/g, "");

    if (digitos.length !== 16) {
      setError("El número de tarjeta debe tener 16 dígitos.");
      return;
    }
    if (!venceValido(vence)) {
      setError("Ingresa una fecha de vencimiento válida (MM/AA).");
      return;
    }
    if (cvv.length !== 3) {
      setError("El CVV debe tener 3 dígitos.");
      return;
    }

    setError("");
    setFase("procesando");

    timer.current = window.setTimeout(() => {
      // Simulación: las tarjetas que empiezan con 5186 se rechazan
      if (digitos.startsWith("5186")) {
        setFase("rechazado");
        return;
      }
      onAprobado({
        medio,
        tarjeta: digitos.slice(-4), // nunca se guarda el número completo
        autorizacion: String(Math.floor(100000 + Math.random() * 900000)),
      });
    }, 2000);
  };

  const campo =
    "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#6c3fc5]";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pago con Webpay"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* Encabezado */}
        <div className="flex items-center justify-between bg-[#452080] px-5 py-3 text-white">
          <div className="flex items-center gap-2 font-semibold">
            <Lock size={18} />
            <span>Pago seguro con Webpay</span>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            disabled={fase === "procesando"}
            aria-label="Cerrar"
            className="hover:text-[#ffc83d] disabled:opacity-40"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4 p-5">

          <p className="rounded-md bg-[#ffc83d]/30 px-3 py-2 text-xs text-slate-800">
            <strong>Simulación.</strong> No ingreses datos reales de tu tarjeta.
          </p>

          <div className="flex items-center justify-between text-sm">
            <div>
              <p className="text-slate-500">Comercio</p>
              <p className="font-semibold">O’ndeTioMauri</p>
            </div>
            <div className="text-right">
              <p className="text-slate-500">Monto a pagar</p>
              <p className="text-xl font-bold text-[#452080]">
                ${total.toLocaleString("es-CL")}
              </p>
            </div>
          </div>

          {fase === "procesando" && (
            <div className="flex flex-col items-center gap-3 py-10 text-slate-700">
              <Loader2 size={40} className="animate-spin text-[#6c3fc5]" />
              <p>Procesando tu pago…</p>
              <p className="text-xs text-slate-500">No cierres esta ventana.</p>
            </div>
          )}

          {fase === "rechazado" && (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <XCircle size={44} className="text-red-500" />
              <p className="font-semibold">Transacción rechazada</p>
              <p className="text-sm text-slate-600">
                El emisor de la tarjeta no autorizó el pago. Prueba con otra tarjeta.
              </p>
              <div className="mt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setFase("formulario")}
                  className="rounded-lg bg-[#452080] px-5 py-2 text-sm font-semibold text-white hover:bg-[#6c3fc5]"
                >
                  Reintentar
                </button>
                <button
                  type="button"
                  onClick={onCerrar}
                  className="rounded-lg border border-[#452080] px-5 py-2 text-sm font-semibold text-[#452080]"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {fase === "formulario" && (
            <form onSubmit={pagar} className="space-y-3">
              <p className="text-sm text-slate-600">Medio de pago: {medio}</p>

              <label className="block text-sm">
                <span className="mb-1 block font-semibold">Número de tarjeta</span>
                <input
                  value={numero}
                  onChange={(e) => cambiarNumero(e.target.value)}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="0000 0000 0000 0000"
                  className={campo}
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm">
                  <span className="mb-1 block font-semibold">Vencimiento</span>
                  <input
                    value={vence}
                    onChange={(e) => cambiarVence(e.target.value)}
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="MM/AA"
                    className={campo}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-semibold">CVV</span>
                  <input
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 3))}
                    inputMode="numeric"
                    autoComplete="off"
                    type="password"
                    placeholder="123"
                    className={campo}
                  />
                </label>
              </div>

              {error && (
                <p role="alert" className="rounded-md bg-red-50 px-3 py-1.5 text-xs text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full rounded-lg bg-[#6c3fc5] py-2.5 font-semibold text-white hover:bg-[#452080]"
              >
                Pagar ${total.toLocaleString("es-CL")}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default ModalWebpay;