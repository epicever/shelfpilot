export const palette = {
  ink: "#16211f",
  muted: "#65716d",
  paper: "#fbfaf7",
  surface: "#ffffff",
  line: "#dedbd2",
  green: "#17483f",
  moss: "#d9eadf",
  gold: "#f0b44c",
  rose: "#d96758",
  blue: "#315e8a"
};

export const shadows = {
  soft: "0 18px 50px rgba(22, 33, 31, 0.10)",
  crisp: "0 8px 20px rgba(22, 33, 31, 0.08)"
};

export const commonCss = `
  :root {
    color: ${palette.ink};
    background: ${palette.paper};
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-synthesis: none;
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
  }

  * { box-sizing: border-box; }
  body { margin: 0; min-width: 320px; }
  button, input, select { font: inherit; }
  button { cursor: pointer; }
  a { color: inherit; text-decoration: none; }
`;

