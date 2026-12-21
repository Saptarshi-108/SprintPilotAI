import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Alert,
  CircularProgress,
  IconButton,
} from "@mui/material";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import api from "../api/axiosConfig";
import { useThemeMode } from "../themeContext";

const Login = () => {
  const navigate = useNavigate();
  const { mode, toggleMode } = useThemeMode();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", formData);

      const token = response.data.token;

      if (!token) {
        throw new Error("Authentication token missing");
      }

      sessionStorage.setItem("token", token);

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Invalid email or password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background:
          "linear-gradient(90deg, rgba(4,4,4,.94) 0%, rgba(4,4,4,.68) 48%, rgba(4,4,4,.28) 100%), url('/images/desert-galaxy-glow-macos-hj-1908x1193.jpg') center/cover",
        padding: { xs: 2, md: 8 },
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          width: 420,
          height: 420,
          borderRadius: "50%",
          border: "1px solid rgba(255,255,255,.25)",
          right: -100,
          top: -240,
          boxShadow: "0 0 0 70px rgba(225,6,0,.16), 0 0 0 140px rgba(255,255,255,.05)",
        },
      }}
    >
      <IconButton
        onClick={toggleMode}
        aria-label={`Switch to ${mode === "light" ? "dark" : "light"} mode`}
        sx={{
          position: "absolute",
          top: 18,
          right: 18,
          zIndex: 2,
          color: "white",
          border: "1px solid rgba(255,255,255,.35)",
          backgroundColor: "rgba(0,0,0,.35)",
        }}
      >
        {mode === "light" ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
      </IconButton>
      <IconButton
        component={Link}
        to="/"
        aria-label="Go to landing page"
        title="Go to landing page"
        sx={{
          position: "absolute",
          top: 18,
          left: 18,
          zIndex: 2,
          color: "white",
          border: "1px solid rgba(255,255,255,.35)",
          backgroundColor: "rgba(0,0,0,.35)",
          "&:hover": {
            color: "#e10600",
            backgroundColor: "rgba(255,255,255,.12)",
          },
        }}
      >
        <HomeOutlinedIcon />
      </IconButton>
      <Paper
        elevation={3}
        sx={{
          padding: 4,
          width: "100%",
          maxWidth: 400,
          borderRadius: 0,
          position: "relative",
          boxShadow: "0 30px 80px rgba(0,0,0,.3)",
          border: "1px solid rgba(255,255,255,.35)",
          p: { xs: 3, md: 5 },
          ml: { xs: 0, md: "auto" },
          mr: { md: "8vw" },
          animation: "sprintReveal .8s cubic-bezier(.2,.75,.25,1) both",
        }}
      >
        <Typography
          variant="h4"
          align="center"
          fontWeight="bold"
          color="text.primary"
          gutterBottom
        >
          SPRINTPILOT AI
        </Typography>

        <Typography
          variant="body1"
          align="center"
          color="text.secondary"
          sx={{ mb: 3 }}
        >
          Sign in to your account
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            required
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            margin="normal"
          />

          <TextField
            fullWidth
            required
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            margin="normal"
          />

          <Button
            fullWidth
            type="submit"
            variant="contained"
            size="large"
            disabled={loading}
            sx={{ mt: 3, mb: 2 }}
          >
            {loading ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              "Login"
            )}
          </Button>
        </Box>

        <Typography align="center" variant="body2">
          Don't have an account?{" "}
          <Link to="/register">Register</Link>
        </Typography>
      </Paper>
    </Box>
  );
};

export default Login;