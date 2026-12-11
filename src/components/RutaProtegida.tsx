import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../store/AuthContext";
import type { Rol } from "../types";

// Sin "rol": basta con haber iniciado sesión. Con "rol": exige ese rol.
function RutaProtegida({ rol }: { rol?: Rol }) {
  const { usuario } = useAuth();
  const location = useLocation();

  if (!usuario) {
    return (
      <Navigate
        to="/iniciar-sesion"
        replace
        state={{ desde: location.pathname }}
      />
    );
  }

  if (rol && usuario.rol !== rol) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default RutaProtegida;