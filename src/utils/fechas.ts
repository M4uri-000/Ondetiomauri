function dos(n: number): string {
  return String(n).padStart(2, "0");
}

// Fecha local en formato 2026-12-01 (toISOString usa UTC y puede adelantar el día)
export function aISO(d: Date): string {
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

export function horaTexto(d: Date): string {
  return `${dos(d.getHours())}:${dos(d.getMinutes())}`;
}