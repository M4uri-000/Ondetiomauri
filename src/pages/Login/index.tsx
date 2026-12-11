import { useState, type FormEvent } from "react";
import { useNavigate, useLocation, Link } from "react-router";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../store/AuthContext";
import logo from "../../assets/images/logo.png";
import fondo from "../../assets/images/fondo.png";

const EMAIL_ADMIN = "admin@ondetiomauri.cl";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { iniciarSesion } = useAuth();

  // Página a la que quería entrar antes de que lo mandaran al login
  const desde = (location.state as { desde?: string } | null)?.desde;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verPassword, setVerPassword] = useState(false);
  const [error, setError] = useState("");

  const volver = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/");
  };

  const enviar = (e: FormEvent) => {
    e.preventDefault();

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailValido) {
      setError("Ingresa un email válido.");
      return;
    }
    if (password.length === 0) {
      setError("Ingresa tu contraseña.");
      return;
    }

    const resultado = iniciarSesion(email, password);
    if (!resultado.ok) {
      setError(resultado.error);
      return;
    }

    setError("");

    // El admin va a su panel; el cliente vuelve a donde estaba
    const esAdmin = email.trim().toLowerCase() === EMAIL_ADMIN;
    navigate(esAdmin ? "/admin" : desde ?? "/", { replace: true });
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#452080] via-[#6c3fc5] to-[#c9b6f5] p-6">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border-4 border-[#ffc83d] bg-white shadow-xl md:grid-cols-2">

        {/* Panel izquierdo: bienvenida */}
        <section className="flex flex-col items-center bg-[#ede4fa] p-6 text-center md:border-r-2 md:border-[#452080]">

          {/* Título en arco */}
          <svg
            viewBox="0 0 400 110"
            className="w-full max-w-sm"
            aria-label="Bienvenido a O’ndeTioMauri"
          >
            <defs>
              <path id="arco" d="M 15 105 Q 200 -15 385 105" />
            </defs>
            <text fontSize="26" textAnchor="middle" fontFamily="serif">
              <textPath href="#arco" startOffset="50%">
                <tspan fill="#1e1b2e">¡Bienvenido a </tspan>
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
            <span className="text-[#6c3fc5]">Arma</span> tu pedido desde donde estés
          </p>
          <p className="text-2xl font-semibold text-slate-900">&amp;</p>
          <p className="text-xl text-[#6c3fc5]">pasa a retirarlo</p>

          <p className="mt-4 text-sm text-slate-900">
            listo en el local, sin filas ni esperas.
            <br />
            <span className="text-[#6c3fc5]">INICIA SESIÓN</span> para comenzar.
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
          <h1 className="mb-6 text-center font-serif text-3xl text-slate-900">
            Inicia Sesión
          </h1>

          <form onSubmit={enviar} className="mx-auto flex w-full max-w-xs flex-col gap-3">

            <label className="block rounded-lg border border-[#6c3fc5] bg-white px-3 py-1.5">
              <span className="block text-xs font-semibold text-slate-900">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ejemplo@ejemplo.com"
                autoComplete="email"
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-300"
              />
            </label>

            <label className="block rounded-lg border border-[#6c3fc5] bg-white px-3 py-1.5">
              <span className="block text-xs font-semibold text-slate-900">Contraseña</span>
              <div className="flex items-center gap-2">
                <input
                  type={verPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingrese su Contraseña"
                  autoComplete="current-password"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-300"
                />
                <button
                  type="button"
                  onClick={() => setVerPassword(!verPassword)}
                  aria-label={verPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  className="text-slate-500 hover:text-[#452080]"
                >
                  {verPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            {error && (
              <p role="alert" className="rounded-md bg-red-50 px-3 py-1.5 text-xs text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-2 rounded-lg bg-[#6c3fc5] py-2 font-semibold text-white hover:bg-[#452080]"
            >
              Iniciar sesión
            </button>

            <p className="text-center text-sm font-semibold text-slate-900">O</p>

            <button
              type="button"
              onClick={() => alert("Aquí se conectará el inicio de sesión con Google")}
              className="flex items-center justify-center gap-3 rounded-lg border border-slate-400 bg-white py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.4-4.7 7l7.3 5.7c4.3-4 6.8-9.9 6.8-17.2z" />
                <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
                <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.3-5.7c-2 1.4-4.7 2.2-8.6 2.2-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
              </svg>
              Continuar con Google
            </button>

            <Link
              to="/crear-cuenta"
              className="rounded-lg border border-[#452080] bg-[#452080] py-2 text-center font-semibold text-white hover:bg-[#6c3fc5]"
            >
              Crear cuenta
            </Link>
          </form>
        </section>

      </div>
    </main>
  );
}

export default Login;