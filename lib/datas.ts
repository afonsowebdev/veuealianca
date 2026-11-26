// Partes da data para o bloco "SÁBADO | 19 | ÀS 15H30" dos convites.
// Usa UTC ao meio-dia para o dia nunca mudar com o fuso horário (servidor e browser iguais).

export type BlocoData = {
  diaSemana: string; // "sábado"
  dia: string; // "19"
  mes: string; // "junho"
  ano: string; // "2027"
  hora: string; // "15h30"
};

export function blocoData(isoData: string, hora: string): BlocoData {
  const data = new Date(`${isoData}T12:00:00Z`);
  const parte = (opcoes: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("pt-PT", { timeZone: "UTC", ...opcoes }).format(data);

  return {
    diaSemana: parte({ weekday: "long" }),
    dia: parte({ day: "numeric" }),
    mes: parte({ month: "long" }),
    ano: parte({ year: "numeric" }),
    hora: hora.replace(":", "h"),
  };
}
