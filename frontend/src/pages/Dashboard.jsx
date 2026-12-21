import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  LinearProgress,
  Button,
} from "@mui/material";
import { Link } from "react-router-dom";
import api from "../api/axiosConfig";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/dashboard");
        setStats(response.data);
      } catch {
        setError("Unable to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const cards = [
    {
      title: "Total Projects",
      value: stats?.totalProjects ?? 0,
      color: "#90c7ff",
      to: "/projects",
    },
    {
      title: "Total Tasks",
      value: stats?.totalTasks ?? 0,
      color: "#dd8dff",
      to: "/tasks",
    },
    {
      title: "Completed Tasks",
      value: stats?.completedTasks ?? 0,
      color: "#97ff9b",
      to:"#",
    },
    {
      title: "Pending Tasks",
      value: stats?.pendingTasks ?? 0,
      color: "#ffcea6",
      to: "#",
    },
  ];

  const progress = Math.min(
    100,
    Math.max(0, Number(stats?.sprintProgress) || 0)
  );

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ pb: 6 }}>
      <Box
        onPointerMove={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect();
          setPointer({
            x: (event.clientX - bounds.left - bounds.width / 2) / 35,
            y: (event.clientY - bounds.top - bounds.height / 2) / 35,
          });
        }}
        onPointerLeave={() => setPointer({ x: 0, y: 0 })}
        sx={{
          minHeight: { xs: 330, md: 430 },
          display: "flex",
          alignItems: "flex-end",
          position: "relative",
          overflow: "hidden",
          color: "white",
          p: { xs: 3, md: 7 },
          backgroundImage:
            "linear-gradient(90deg, rgba(0,0,0,.9), rgba(0,0,0,.2) 75%), url('https://unsplash.com/photos/runners-sprint-down-a-street-in-motion-3xxG3Mw7nOg')",
          backgroundPosition: "center",
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          "&::after": {
            content: '""',
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background:
              "linear-gradient(110deg, transparent 0 58%, rgba(225,6,0,.85) 58% 59%, transparent 59%)",
            opacity: 0.8,
            transition: "transform .2s ease-out",
            transform: `translate(${pointer.x}px, ${pointer.y}px)`,
          },
        }}
      >
        <Box className="motion-reveal" sx={{ position: "relative", zIndex: 1, maxWidth: 780 }}>
          <Typography
            variant="overline"
            sx={{ color: "#ff2b23", fontWeight: 900, letterSpacing: ".28em" }}
          >
            Performance command center
          </Typography>
          <Typography
            variant="h2"
            sx={{
              fontSize: { xs: "3rem", md: "5.6rem" },
              lineHeight: 0.92,
              mt: 1,
            }}
          >
            Drive Every Sprint Forward
          </Typography>
          <Typography sx={{ color: "rgba(255,255,255,.75)", mt: 3, maxWidth: 620 }}>
            Track delivery momentum, focus your team, and move from planning to finish line.
          </Typography>
        </Box>
      </Box>

      <Box sx={{ px: { xs: 2, md: 5 }, mt: -4, position: "relative", zIndex: 2 }}>
      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Grid container spacing={2}>
        {cards.map((card) => (
          <Grid key={card.title} size={{ xs: 12, sm: 6, md: 3 }}>
            <Card
              elevation={2}
              component={card.to ? Link : "div"}
              {...(card.to ? { to: card.to } : {})}
              sx={{
                borderRadius: 2,
                textDecoration: "none",
                color: "inherit",
                backgroundColor: "#ff2b23",
                cursor: card.to ? "pointer" : "default",
                display: "block",
                width: "100%",
                minHeight: 150,
                border: "1px solid rgba(17,17,17,.12)",
                boxShadow: "8px 8px 0 rgba(17,17,17,.05)",
                position: "relative",
                overflow: "hidden",
                transition: "transform .18s ease, box-shadow .18s ease",
                "&::after": card.to ? {
                  content: '""',
                  position: "absolute",
                  top: 0,
                  left: "-120%",
                  width: "70%",
                  height: "100%",
                  background:
                    "linear-gradient(90deg, transparent, rgba(255,255,255,.35), transparent)",
                  transform: "skewX(-20deg)",
                  transition: "left .55s ease",
                  pointerEvents: "none",
                } : undefined,
                "&:hover": card.to ? {
                  transform: "translateY(-3px)",
                  boxShadow: "0 16px 36px rgba(17,17,17,.16)",
                } : undefined,
                "&:hover::after": card.to ? {
                  left: "140%",
                } : undefined,
              }}
            >
              <CardContent>
<Typography
  sx={{
    fontFamily: '"Roboto Slab", serif',
    fontOpticalSizing: "auto",
    fontSize: "1.6rem",
    fontWeight: 900,
    color: "#100505",
  }}
>
                  {card.title}
                </Typography>

                <Typography
                  variant="h2"
                  sx={{
                    fontFamily: '"Roboto Slab", serif',
                    fontWeight: 900,
                    color: card.color,
                    mt: 1,
                  }}
                >
                  {card.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card className="motion-reveal-delay" sx={{ mt: 3, borderRadius: 0, background: "#111", color: "white" }} elevation={0}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Sprint Progress
          </Typography>

          <Typography variant="h4" fontWeight="bold">
            {progress}%
          </Typography>

          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              height: 12,
              borderRadius: 0,
              mt: 2,
              backgroundColor: "rgba(255,255,255,.15)",
              "& .MuiLinearProgress-bar": { backgroundColor: "#e10600" },
            }}
          />
        </CardContent>
      </Card>

      <Box sx={{ mt: 4, display: "flex", gap: 2, flexWrap: "wrap" }}>
        <Button component={Link} to="/tasks" variant="outlined">
          View Tasks
        </Button>

        <Button component={Link} to="/sprints" variant="outlined">
          View Sprints
        </Button>
      </Box>
      </Box>
    </Box>
  );
};

export default Dashboard;
