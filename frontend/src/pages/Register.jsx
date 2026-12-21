import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  IconButton,
} from "@mui/material";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import api from "../api/axiosConfig";
import { useThemeMode } from "../themeContext";

const Register = () => {
  const navigate = useNavigate();
  const { mode, toggleMode } = useThemeMode();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/register", {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      navigate("/login", {
        replace: true,
        state: {
          message: "Registration successful! Please log in.",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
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
        alignItems: "center",
        justifyContent: "center",
        background:
          "linear-gradient(90deg, rgba(4,4,4,.92), rgba(4,4,4,.65) 55%, rgba(4,4,4,.3)), url('/images/desert-galaxy-glow-macos-hj-1908x1193.jpg') center/cover",
        padding: { xs: 2, md: 8 },
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          width: 420,
          height: 420,
          borderRadius: "50%",
          border: "1px solid rgba(255,255,255,.22)",
          left: -180,
          bottom: -260,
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
      <Paper
        elevation={3}
        sx={{
          width: "100%",
          maxWidth: 420,
          padding: 4,
          borderRadius: 0,
          position: "relative",
          boxShadow: "0 30px 80px rgba(0,0,0,.3)",
          border: "1px solid rgba(255,255,255,.35)",
          p: { xs: 3, md: 4 },
          ml: { md: "auto" },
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
          Create your account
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
            label="Full Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            margin="normal"
            autoComplete="name"
          />

          <TextField
            fullWidth
            required
            label="Email Address"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            margin="normal"
            autoComplete="email"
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
            autoComplete="new-password"
            helperText="Minimum 8 characters"
          />

          <TextField
            fullWidth
            required
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            margin="normal"
            autoComplete="new-password"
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
              "Create Account"
            )}
          </Button>
        </Box>

        <Typography align="center" variant="body2">
          Already have an account?{" "}
          <Link to="/login">Login</Link>
        </Typography>
      </Paper>
    </Box>
  );
};

export default Register;