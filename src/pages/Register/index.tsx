import { useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../store/AuthContext";
import logo from "../../assets/images/logo.png";
import fondo from "../../assets/images/fondo.png";

interface CampoProps {
  etiqueta: string;
  value: string;
  onChange: (valor: string) => void;
  placeholder: string;
  type?: string;
  autoComplete?: string;
  inputMode?: "text" | "numeric";
  prefijo?: string;
  derecha?: ReactNode;
}

// Campo con etiqueta arriba, como en el diseño
function Campo({
  etiqueta,
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
  inputMode = "text",
  prefijo,
  derecha,
}: CampoProps) {
  return (
    <label className="block rounded-lg border border-[#6c3fc5] bg-white px-3 py-1.5">
      <span className="block text-xs font-semibold text-slate-900">{etiqueta}</span>
      <div className="flex items-center gap-2">
        {prefijo && <span className="text-xs font-semibold text-slate-900">{prefijo}</span>}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          className="w-full bg-transparent text-sm outline-none placeholder:text-slate-300"
        />
        {derecha}
      </div>
    </label>
  );
}

function Register() {
  const navigate = useNavigate();
  const { registrar } = useAuth();

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repetir, setRepetir] = useState("");
  const [telefono, setTelefono] = useState("");
  const [verPassword, setVerPassword] = useState(false);
  const [error, setError] = useState("");

  const volver = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/");
  };

  // Solo deja números y máximo 9 dígitos (celular chileno sin el +56)
  const cambiarTelefono = (valor: string) => {
    setTelefono(valor.replace(/\D/g, "").slice(0, 9));
  };

  const enviar = (e: FormEvent) => {
    e.preventDefault();

    if (nombre.trim().length < 2) {
      setError("Ingresa tu nombre.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Ingresa un email válido.");
      return;
    }
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (password !== repetir) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    if (!/^9\d{8}$/.test(telefono)) {
      setError("Ingresa un celular válido de 9 dígitos, por ejemplo 945678345.");
      return;
    }

    const resultado = registrar({ nombre, email, password, telefono });
    if (!resultado.ok) {
      setError(resultado.error);
      return;
    }

    setError("");
    navigate("/", { replace: true });
  };

  const botonOjo = (
    <button
      type="button"
      onClick={() => setVerPassword(!verPassword)}
      aria-label={verPassword ? "Ocultar contraseñas" : "Mostrar contraseñas"}
      className="text-slate-500 hover:text-[#452080]"
    >
      {verPassword ? <EyeOff size={16} /> : <Eye size={16} />}
    </button>
  );

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#452080] via-[#6c3fc5] to-[#c9b6f5] p-6">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border-4 border-[#ffc83d] bg-white shadow-xl md:grid-cols-2">

        {/* Panel izquierdo: bienvenida */}
        <section className="flex flex-col items-center bg-[#ede4fa] p-6 text-center md:border-r-2 md:border-[#452080]">

          {/* Título en arco */}
          <svg
            viewBox="0 0 400 110"
            className="w-full max-w-xs"
            aria-label="Únete a O’ndeTioMauri"
          >
            <defs>
              <path id="arco" d="M 30 100 Q 200 -5 370 100" />
            </defs>
            <text fontSize="26" textAnchor="middle" fontFamily="serif">
              <textPath href="#arco" startOffset="50%">
                <tspan fill="#1e1b2e">¡Únete a </tspan>
                <tspan fill="#6c3fc5">O’ndeTioMauri</tspan>
                <tspan fill="#1e1b2e">!</tspan>
              </textPath>
            </text>
          </svg>

          <img
            src={logo}
            alt="Logo O’ndeTioMauri"
            className="-mt-2 h-28 w-28 object-contain"
          />

          <p className="mt-2 text-lg text-slate-900">
            <span className="text-[#6c3fc5]">Regístrate</span> en segundos para armar tus
            pedidos desde donde estés
          </p>
          <p className="text-2xl font-semibold text-slate-900">&amp;</p>
          <p className="text-lg text-slate-900">
            pasar a retirarlos listos por el local,
            <br />
            <span className="text-[#6c3fc5]">sin filas ni esperas.</span>
          </p>

          <button
            type="button"
            onClick={volver}
            className="mt-auto self-start rounded-lg border border-[#452080] bg-[#452080] px-8 py-2 text-sm font-semibold text-white hover:bg-[#6c3fc5]"
          >
            Volver
          </button>
        </section>

        {/* Panel derecho: formulario */}
        <section
          className="flex flex-col justify-center px-8 py-8"
          style={{ backgroundImage: `url(${fondo})`, backgroundSize: "420px auto" }}
        >
          <h1 className="mb-5 text-center font-serif text-3xl text-slate-900">
            Crear Cuenta
          </h1>

          <form onSubmit={enviar} className="mx-auto flex w-full max-w-xs flex-col gap-3">

            <Campo
              etiqueta="Nombre"
              value={nombre}
              onChange={setNombre}
              placeholder="Ingrese su Nombre"
              autoComplete="name"
            />

            <Campo
              etiqueta="Email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="ejemplo@ejemplo.com"
              autoComplete="email"
            />

            <Campo
              etiqueta="Contraseña"
              type={verPassword ? "text" : "password"}
              value={password}
              onChange={setPassword}
              placeholder="Ingrese su Contraseña"
              autoComplete="new-password"
              derecha={botonOjo}
            />

            <Campo
              etiqueta="Repetir Contraseña"
              type={verPassword ? "text" : "password"}
              value={repetir}
              onChange={setRepetir}
              placeholder="Ingrese nuevamente su Contraseña"
              autoComplete="new-password"
            />

            <Campo
              etiqueta="Teléfono"
              type="tel"
              inputMode="numeric"
              prefijo="+56"
              value={telefono}
              onChange={cambiarTelefono}
              placeholder="945678345"
              autoComplete="tel-national"
            />

            {error && (
              <p role="alert" className="rounded-md bg-red-50 px-3 py-1.5 text-xs text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-1 rounded-lg bg-[#6c3fc5] py-2 font-semibold text-white hover:bg-[#452080]"
            >
              Crear cuenta
            </button>
          </form>
        </section>

      </div>
    </main>
  );
}

export default Register;