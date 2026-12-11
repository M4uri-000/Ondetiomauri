import { createContext, useContext, useState, type ReactNode } from "react";
import type { Usuario, Sesion } from "../types";

const CLAVE_USUARIOS = "ondetiomauri_usuarios";
const CLAVE_SESION = "ondetiomauri_sesion";

// Cuenta del dueño, se crea sola la primera vez
const adminInicial: Usuario = {
  id: 1,
  nombre: "Mauri",
  email: "admin@ondetiomauri.cl",
  password: "admin123",
  rol: "admin",
};

// Cliente de demostración con cuenta precargada
const clienteDemo: Usuario = {
  id: -1,
  nombre: "Cliente Demo",
  email: "cliente@demo.cl",
  password: "123456",
  telefono: "912345678",
  rol: "cliente",
};


type Resultado = { ok: true } | { ok: false; error: string };

function leer<T>(clave: string, defecto: T): T {
  try {
    const raw = localStorage.getItem(clave);
    return raw ? (JSON.parse(raw) as T) : defecto;
  } catch {
    return defecto;
  }
}

function cargarUsuarios(): Usuario[] {
  const usuarios = leer<Usuario[]>(CLAVE_USUARIOS, []);

  let actualizados = [...usuarios];

  // Comprobar que exista el administrador
  if (!actualizados.some((u) => u.rol === "admin")) {
    actualizados.push(adminInicial);
  }

  // Comprobar que exista el cliente de demostración
  if (
    !actualizados.some(
      (u) => u.email.toLowerCase() === clienteDemo.email
    )
  ) {
    actualizados.push(clienteDemo);
  }

  // Guardar solamente si hubo cambios
  if (actualizados.length !== usuarios.length) {
    localStorage.setItem(
      CLAVE_USUARIOS,
      JSON.stringify(actualizados)
    );
  }

  return actualizados;
}

interface DatosRegistro {
  nombre: string;
  email: string;
  password: string;
  telefono: string;
}

interface AuthContextType {
  usuario: Sesion | null;
  esAdmin: boolean;
  registrar: (datos: DatosRegistro) => Resultado;
  iniciarSesion: (email: string, password: string) => Resultado;
  cerrarSesion: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuarios, setUsuarios] = useState<Usuario[]>(cargarUsuarios);
  const [usuario, setUsuario] = useState<Sesion | null>(() =>
    leer<Sesion | null>(CLAVE_SESION, null)
  );

  const abrirSesion = (u: Usuario) => {
    const sesion: Sesion = {
        id: u.id,
        nombre: u.nombre,
        email: u.email,
        telefono: u.telefono,
        rol: u.rol,
    };
    setUsuario(sesion);
    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  };

  const registrar: AuthContextType["registrar"] = (datos) => {
    const correo = datos.email.trim().toLowerCase();

    if (usuarios.some((u) => u.email === correo)) {
        return { ok: false, error: "Ya existe una cuenta con ese email." };
    }

    const nuevo: Usuario = {
        id: Date.now(),
        nombre: datos.nombre.trim(),
        email: correo,
        password: datos.password,
        telefono: datos.telefono,
        rol: "cliente", // todos los registros nuevos son clientes
    };

    const actualizados = [...usuarios, nuevo];
    setUsuarios(actualizados);
    localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(actualizados));
    abrirSesion(nuevo);
    return { ok: true };
  };

  const iniciarSesion: AuthContextType["iniciarSesion"] = (email, password) => {
    const correo = email.trim().toLowerCase();
    const encontrado = usuarios.find(
      (u) => u.email === correo && u.password === password
    );

    if (!encontrado) {
      return { ok: false, error: "Email o contraseña incorrectos." };
    }

    abrirSesion(encontrado);
    return { ok: true };
  };

  const cerrarSesion = () => {
    setUsuario(null);
    localStorage.removeItem(CLAVE_SESION);
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        esAdmin: usuario?.rol === "admin",
        registrar,
        iniciarSesion,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}