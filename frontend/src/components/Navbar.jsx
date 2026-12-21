import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Divider,
  ListItemText,
  CircularProgress,
} from "@mui/material";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import { useEffect, useState } from "react";
import api from "../api/axiosConfig";
import { useThemeMode } from "../themeContext";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { mode, toggleMode } = useThemeMode();
  const [anchorEl, setAnchorEl] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    const fetchProfile = async () => {
      setLoadingProfile(true);
      try {
        const response = await api.get("/users/profile-summary");
        setProfile(response.data);
      } catch {
        setProfile(null);
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchProfile();
  }, []);

  const handleProfileOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const navItems = [
    ["/dashboard", "Dashboard"],
    ["/projects", "Projects"],
    ["/tasks", "Tasks"],
    ["/sprints", "Sprints"],
    ["/ai", "AI Assistant"],
  ];

  return (
    <AppBar position="sticky" elevation={0}>
      <Toolbar sx={{ minHeight: { xs: 68, md: 76 }, gap: 2 }}>
        <Typography
          variant="h6"
          component={Link}
          to="/dashboard"
          sx={{
            color: mode === "light" ? "white" : "#111111",
            textDecoration: "none",
            fontWeight: 800,
            letterSpacing: "-0.04em",
            whiteSpace: "nowrap",
          }}
        >
          SPRINTPILOT <Box component="span" sx={{ color: "#ff2b23" }}>AI</Box>
        </Typography>

        <Box
          sx={{
            display: "flex",
            gap: 0.5,
            ml: "auto",
            overflowX: "auto",
            scrollbarWidth: "none",
          }}
        >
          {navItems.map(([path, label]) => (
            <Button
              key={path}
              color="inherit"
              component={Link}
              to={path}
              sx={{
                px: 1.5,
                whiteSpace: "nowrap",
                color: mode === "light"
                  ? (location.pathname === path ? "#ffffff" : "rgba(255,255,255,.7)")
                  : (location.pathname === path ? "#111111" : "rgba(17,17,17,.65)"),
                backgroundColor: location.pathname === path
                  ? (mode === "light" ? "rgba(255,255,255,.12)" : "rgba(17,17,17,.1)")
                  : "transparent",
                "&:hover": {
                  backgroundColor: mode === "light"
                    ? "rgba(255,255,255,.14)"
                    : "rgba(17,17,17,.12)",
                },
              }}
            >
              {label}
            </Button>
          ))}

          <Button
            color="inherit"
            variant="outlined"
            onClick={handleLogout}
            sx={{
              ml: 1,
              borderColor: mode === "light"
                ? "rgba(255,255,255,.4)"
                : "rgba(17,17,17,.4)",
              color: mode === "light" ? "white" : "#111111",
              whiteSpace: "nowrap",
            }}
          >
            Logout
          </Button>

          <IconButton
            onClick={toggleMode}
            aria-label={`Switch to ${mode === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${mode === "light" ? "dark" : "light"} mode`}
            sx={{
              color: mode === "light" ? "#ffffff" : "#111111",
              border: mode === "light"
                ? "1px solid rgba(255,255,255,.18)"
                : "1px solid rgba(17,17,17,.2)",
            }}
          >
            {mode === "light" ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
          </IconButton>

          <IconButton
            onClick={handleProfileOpen}
            sx={{ color: "#ff2b23", border: "1px solid rgba(255,255,255,.18)" }}
          >
            <AccountCircleIcon />
          </IconButton>
        </Box>

        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleProfileClose}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
        >
          {loadingProfile ? (
            <MenuItem>
              <CircularProgress size={18} sx={{ mr: 1 }} />
              <ListItemText primary="Loading profile..." />
            </MenuItem>
          ) : (
            <>
              <MenuItem disabled>
                <ListItemText primary={`Name: ${profile?.name ?? "-"}`} />
              </MenuItem>
              <MenuItem disabled>
                <ListItemText primary={`Role: ${profile?.role ?? "-"}`} />
              </MenuItem>
              <MenuItem disabled>
                <ListItemText primary={`Project: ${profile?.projectAllotted ?? "-"}`} />
              </MenuItem>
              <MenuItem disabled>
                <ListItemText
                  primary={`Current Project Manager: ${profile?.currentProjectManager ?? "-"}`}
                />
              </MenuItem>
              <Divider />
              <MenuItem disabled>
                <ListItemText primary={`Tasks Assigned: ${profile?.tasksAssigned ?? 0}`} />
              </MenuItem>
              <MenuItem disabled>
                <ListItemText primary={`Tasks Completed: ${profile?.tasksCompleted ?? 0}`} />
              </MenuItem>
              <MenuItem disabled>
                <ListItemText
                  primary={`Task Completion: ${(profile?.tasksCompletedPercentage ?? 0).toFixed(2)}%`}
                />
              </MenuItem>
            </>
          )}
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;