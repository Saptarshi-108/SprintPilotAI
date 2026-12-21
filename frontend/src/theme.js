import { createTheme } from "@mui/material/styles";

const red = "#e10600";

export const createAppTheme = (mode) => {
  const dark = mode === "dark";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: red,
        dark: "#a90400",
        contrastText: "#ffffff",
      },
      secondary: {
        main: dark ? "#f5f5f5" : "#111111",
      },
      success: { main: "#16b876" },
      warning: { main: "#f58a29" },
      background: {
        default: dark ? "#080808" : "#f2efe9",
        paper: dark ? "#171717" : "#fbfaf7",
      },
      text: {
        primary: dark ? "#f5f5f5" : "#111111",
        secondary: dark ? "#b8b8b8" : "#67645f",
      },
    },
    shape: { borderRadius: 16 },
    typography: {
      fontFamily: '"Inter", "Segoe UI", Arial, sans-serif',
      h2: { fontWeight: 900, letterSpacing: "-0.06em", textTransform: "uppercase" },
      h4: { fontWeight: 900, letterSpacing: "-0.055em", textTransform: "uppercase" },
      h5: { fontWeight: 850, letterSpacing: "-0.025em" },
      h6: { fontWeight: 700, letterSpacing: "-0.015em" },
      button: { fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundImage: dark
              ? "radial-gradient(circle at 5% 0%, rgba(225,6,0,.12), transparent 27%)"
              : "radial-gradient(circle at 5% 0%, rgba(225,6,0,.08), transparent 27%)",
            transition: "background-color .25s ease, color .25s ease",
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            background: dark ? "rgba(245,245,245,.96)" : "rgba(8,8,8,.96)",
            color: dark ? "#111111" : "#ffffff",
            boxShadow: "0 10px 35px rgba(0,0,0,.2)",
            backdropFilter: "blur(16px)",
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 0,
            paddingLeft: 18,
            paddingRight: 18,
            minHeight: 40,
            transition: "transform .22s ease, box-shadow .22s ease, background .22s ease",
            "&:hover": { transform: "translateY(-1px)" },
          },
          contained: {
            boxShadow: "6px 6px 0 rgba(225,6,0,.18)",
            "&:hover": { boxShadow: "9px 9px 0 rgba(225,6,0,.22)" },
          },
          outlined: {
            borderWidth: 1.5,
            "&:hover": { borderWidth: 1.5 },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            border: `1px solid ${dark ? "rgba(255,255,255,.12)" : "rgba(17,17,17,.12)"}`,
            borderRadius: 0,
            boxShadow: dark
              ? "8px 8px 0 rgba(255,255,255,.04)"
              : "8px 8px 0 rgba(17,17,17,.05)",
          },
        },
      },
      MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
      MuiTextField: { defaultProps: { variant: "outlined" } },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 0,
            backgroundColor: dark ? "rgba(23,23,23,.95)" : "rgba(255,255,255,.82)",
            "& fieldset": { borderColor: dark ? "#575757" : "#d8e0eb" },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 0,
            boxShadow: "0 30px 80px rgba(0,0,0,.35)",
          },
        },
      },
      MuiChip: { styleOverrides: { root: { fontWeight: 700, borderRadius: 0 } } },
      MuiAlert: { styleOverrides: { root: { borderRadius: 12 } } },
      MuiTableHead: {
        styleOverrides: {
          root: {
            backgroundColor: dark ? "#f5f5f5" : "#151515",
            "& .MuiTableCell-head": {
              color: dark ? "#111111" : "#ffffff",
              fontWeight: 800,
            },
          },
        },
      },
    },
  });
};
