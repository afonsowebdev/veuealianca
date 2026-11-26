// Cores da marca (Opção B · Noite bordô). Fonte: tabela "Cores da marca" do CLAUDE.md.
// Única fonte das cores: usada pelo tailwind.config.ts e pelos componentes que precisam do hex.

export const cores = {
  bordo: {
    900: "#340913",
    800: "#4A0E1A",
    700: "#6E1A2C",
    600: "#7B1830",
  },
  ouro: {
    300: "#F3DEAA",
    400: "#E2C688",
    500: "#C9A15A",
  },
  marfim: {
    50: "#FFFDF8",
    100: "#F7EFE2",
    200: "#EFE3D1",
  },
  areia: {
    300: "#E4D3BD",
  },
  tinta: "#2E1418",
  "texto-suave": "#5A4446",
  "texto-claro": "#E8D9C4",
} as const;
