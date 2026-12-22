const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const time = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
});
const shortDate = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
});
const longDate = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const yesterday = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d;
};

export const formatTime = (iso: string) => time.format(new Date(iso));

/** Horário se for hoje, "Ontem" ou a data curta — para a lista de conversas. */
export const formatListDate = (iso: string) => {
  const date = new Date(iso);
  if (sameDay(date, new Date())) return time.format(date);
  if (sameDay(date, yesterday())) return "Ontem";
  return shortDate.format(date);
};

/** Separador de dia dentro da conversa. */
export const formatDayDivider = (iso: string) => {
  const date = new Date(iso);
  if (sameDay(date, new Date())) return "Hoje";
  if (sameDay(date, yesterday())) return "Ontem";
  return longDate.format(date);
};

export const isSameDay = (a: string, b: string) =>
  sameDay(new Date(a), new Date(b));
