import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  IconButton,
  Typography,
} from "@mui/material";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { useThemeMode } from "../themeContext";

const capabilities = [
  ["01", "Project Intelligence", "Structure ideas into clear projects, tasks, and measurable delivery goals."],
  ["02", "Sprint Execution", "Plan focused sprint cycles, manage ownership, and monitor progress in one place."],
  ["03", "AI Acceleration", "Generate detailed task breakdowns, estimates, acceptance criteria, and subtasks."],
  ["04", "Team Alignment", "Keep project roles, member allocation, and task responsibilities transparent."],
];

const faqs = [
  {
    question: "What is SprintPilot AI?",
    answer:
      "SprintPilot AI is a project and sprint management workspace with AI-assisted task breakdowns, estimates, acceptance criteria, team allocation, and progress tracking.",
  },
  {
    question: "Who can create projects and assign tasks?",
    answer:
      "Project Managers can create projects and, together with Scrum Masters, manage sprints, members, task assignment, and task details according to project permissions.",
  },
  {
    question: "Can AI generate a complete project breakdown?",
    answer:
      "Yes. The AI assistant can generate subtasks, project and task complexity, estimated duration, completion timing, and acceptance criteria.",
  },
  {
    question: "Can developers see work assigned to them?",
    answer:
      "Developers can open a project card or sprint card and view their assigned project-specific tasks without management controls.",
  },
];

export default function Landing() {
  const { mode, toggleMode } = useThemeMode();
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 450);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <Box sx={{ minHeight: "100vh", overflow: "hidden", bgcolor: "background.default" }}>
      <Box
        component="header"
        sx={{
          position: "absolute",
          inset: "0 0 auto 0",
          zIndex: 5,
          px: { xs: 2, md: 5 },
          py: 2.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          color: "white",
        }}
      >
        <Typography sx={{ fontWeight: 900, fontSize: { xs: "1.1rem", md: "1.4rem" } }}>
          SPRINTPILOT <Box component="span" sx={{ color: "#e10600" }}>AI</Box>
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <IconButton
            onClick={toggleMode}
            aria-label="Toggle color mode"
            sx={{ color: "white", border: "1px solid rgba(255,255,255,.35)" }}
          >
            {mode === "light" ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
          </IconButton>
          <Button
            component={Link}
            to="/login"
            variant="contained"
            endIcon={<ArrowOutwardIcon />}
          >
            Login
          </Button>
        </Box>
      </Box>

      <Box
        sx={{
          minHeight: "100svh",
          position: "relative",
          display: "grid",
          alignItems: "end",
          color: "white",
          px: { xs: 2.5, md: 5 },
          pb: { xs: 7, md: 8 },
          pt: 16,
          backgroundImage:
            "linear-gradient(180deg, rgba(0,0,0,.25), rgba(0,0,0,.92)), url('https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=2400&q=88')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          "&::before": {
            content: '""',
            position: "absolute",
            inset: 0,
            opacity: .12,
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.8) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
          },
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: { xs: 110, md: 145 },
            right: { xs: 20, md: 72 },
            display: { xs: "none", sm: "flex" },
            gap: 1,
            flexWrap: "wrap",
            maxWidth: 450,
            justifyContent: "flex-end",
          }}
        >
          {["AI PLANNING", "SPRINT CONTROL", "TASK INTELLIGENCE"].map((label, index) => (
            <Box
              key={label}
              className="motion-reveal-delay"
              sx={{
                px: 2,
                py: 1,
                border: "1px solid rgba(255,255,255,.4)",
                bgcolor: index === 1 ? "#e10600" : "rgba(0,0,0,.3)",
                backdropFilter: "blur(10px)",
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: ".15em",
                animationDelay: `${index * .12 + .15}s`,
              }}
            >
              {label}
            </Box>
          ))}
        </Box>

        <Box className="motion-reveal" sx={{ position: "relative", zIndex: 1 }}>
          <Typography
            sx={{
              maxWidth: 460,
              mb: 3,
              color: "rgba(255,255,255,.7)",
              fontSize: { xs: 13, md: 15 },
              lineHeight: 1.6,
              textTransform: "uppercase",
              letterSpacing: ".12em",
            }}
          >
            AI-powered delivery platform for teams building ambitious products
          </Typography>
          <Typography
            variant="h1"
            sx={{
              maxWidth: 1150,
              fontSize: { xs: "3.8rem", sm: "5.8rem", md: "8.8rem" },
              lineHeight: 0.83,
              fontWeight: 950,
              letterSpacing: "-.08em",
              textTransform: "uppercase",
            }}
          >
            Delivery that moves
            <Box component="span" sx={{ display: "block", color: "#e10600" }}>
              ideas forward.
            </Box>
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 3, mt: 5, flexWrap: "wrap" }}>
            <Button
              component={Link}
              to="/login"
              variant="contained"
              size="large"
              endIcon={<ArrowOutwardIcon />}
              sx={{ minWidth: 190, minHeight: 58 }}
            >
              Login
            </Button>
            <Typography sx={{ color: "rgba(255,255,255,.72)", maxWidth: 400 }}>
              Plan projects, coordinate teams, assign work, and generate complete task breakdowns.
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box
        sx={{
          py: 2,
          overflow: "hidden",
          bgcolor: "#e10600",
          color: "white",
          borderBlock: "1px solid rgba(0,0,0,.15)",
        }}
      >
        <Box
          sx={{
            display: "flex",
            width: "max-content",
            gap: 6,
            whiteSpace: "nowrap",
            fontWeight: 900,
            fontSize: { xs: 18, md: 24 },
            letterSpacing: ".04em",
            animation: "landingMarquee 24s linear infinite",
            "@keyframes landingMarquee": {
              from: { transform: "translateX(0)" },
              to: { transform: "translateX(-50%)" },
            },
          }}
        >
          {[0, 1].map((copy) => (
            <Box component="span" key={copy}>
              PROJECTS &nbsp;✦&nbsp; SPRINTS &nbsp;✦&nbsp; TASKS &nbsp;✦&nbsp; AI PLANNING
              &nbsp;✦&nbsp; TEAM DELIVERY &nbsp;✦&nbsp; PROJECTS &nbsp;✦&nbsp; SPRINTS
              &nbsp;✦&nbsp; TASKS &nbsp;✦&nbsp;
            </Box>
          ))}
        </Box>
      </Box>

      <Box sx={{ px: { xs: 2, md: 5 }, py: { xs: 8, md: 12 } }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", gap: 4, mb: 7, flexWrap: "wrap" }}>
          <Typography variant="overline" color="primary" sx={{ fontWeight: 900, letterSpacing: ".2em" }}>
            What SprintPilot does
          </Typography>
          <Typography variant="h3" sx={{ maxWidth: 760, lineHeight: 1.05 }}>
            One workspace for structured planning and focused execution.
          </Typography>
        </Box>
        <Grid container spacing={2}>
          {capabilities.map(([number, title, text]) => (
            <Grid key={number} size={{ xs: 12, md: 6 }}>
              <Card
                sx={{
                  height: "100%",
                  minHeight: 300,
                  transition: "transform .25s ease, background-color .25s ease",
                  "&:hover": {
                    transform: "translateY(-6px)",
                    bgcolor: "primary.main",
                    color: "white",
                    "& .muted": { color: "rgba(255,255,255,.75)" },
                  },
                }}
              >
                <CardContent sx={{ p: { xs: 3, md: 5 }, display: "flex", flexDirection: "column", height: "100%" }}>
                  <Typography className="muted" color="text.secondary" sx={{ mb: "auto" }}>
                    {number}
                  </Typography>
                  <Typography variant="h4" sx={{ mt: 7, mb: 2 }}>
                    {title}
                  </Typography>
                  <Typography className="muted" color="text.secondary" sx={{ maxWidth: 480 }}>
                    {text}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      <Box
        sx={{
          bgcolor: mode === "light" ? "#111111" : "#f5f5f5",
          color: mode === "light" ? "#ffffff" : "#111111",
          px: { xs: 3, md: 7 },
          py: { xs: 8, md: 12 },
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 5,
          flexWrap: "wrap",
        }}
      >
        <Typography variant="h2" sx={{ fontSize: { xs: "3.3rem", md: "6.5rem" }, lineHeight: .9, maxWidth: 900 }}>
          Ready to move your team forward?
        </Typography>
        <Button
          component={Link}
          to="/login"
          variant="contained"
          size="large"
          endIcon={<ArrowOutwardIcon />}
          sx={{ minWidth: 170, minHeight: 58 }}
        >
          Login
        </Button>
      </Box>

      <Box sx={{ px: { xs: 2, md: 5 }, py: { xs: 8, md: 12 } }}>
        <Grid container spacing={6}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Typography variant="overline" color="primary" sx={{ fontWeight: 900, letterSpacing: ".2em" }}>
              FAQ
            </Typography>
            <Typography variant="h3" sx={{ mt: 2, lineHeight: 1.05 }}>
              Everything you need to know.
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 8 }}>
            {faqs.map((item, index) => (
              <Accordion
                key={item.question}
                disableGutters
                elevation={0}
                defaultExpanded={index === 0}
                sx={{
                  bgcolor: "transparent",
                  borderTop: "1px solid",
                  borderColor: "divider",
                  "&:last-of-type": { borderBottom: "1px solid", borderColor: "divider" },
                  "&::before": { display: "none" },
                }}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography sx={{ fontWeight: 800, pr: 2 }}>
                    {String(index + 1).padStart(2, "0")}. {item.question}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography color="text.secondary" sx={{ maxWidth: 720, lineHeight: 1.75 }}>
                    {item.answer}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Grid>
        </Grid>
      </Box>

      <Box
        sx={{
          px: { xs: 3, md: 7 },
          py: { xs: 8, md: 10 },
          bgcolor: "#e10600",
          color: "white",
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr auto" },
          alignItems: "end",
          gap: 5,
        }}
      >
        <Box>
          <Typography variant="overline" sx={{ fontWeight: 900, letterSpacing: ".2em" }}>
            Contact us
          </Typography>
          <Typography variant="h2" sx={{ mt: 2, maxWidth: 850, lineHeight: .95 }}>
            Let’s plan your next delivery.
          </Typography>
          <Typography sx={{ mt: 3, color: "rgba(255,255,255,.8)", maxWidth: 620 }}>
            Have questions about SprintPilot AI, project planning, or team setup?
            Reach out and start the conversation.
          </Typography>
        </Box>
        <Button
          component={Link}
          to="/contact"
          variant="contained"
          size="large"
          endIcon={<ArrowOutwardIcon />}
          sx={{
            minWidth: 190,
            minHeight: 58,
            bgcolor: "white",
            color: "#111",
            "&:hover": { bgcolor: "rgba(255,255,255,.88)" },
          }}
        >
          Contact Us
        </Button>
      </Box>

      <IconButton
        aria-label="Scroll to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        sx={{
          position: "fixed",
          right: { xs: 16, md: 28 },
          bottom: { xs: 16, md: 28 },
          zIndex: 10,
          width: 52,
          height: 52,
          color: "white",
          backgroundColor: "#e10600",
          border: "1px solid rgba(255,255,255,.3)",
          opacity: showScrollTop ? 1 : 0,
          visibility: showScrollTop ? "visible" : "hidden",
          transform: showScrollTop ? "translateY(0)" : "translateY(16px)",
          transition: "opacity .25s ease, transform .25s ease, background-color .2s ease",
          boxShadow: "6px 6px 0 rgba(0,0,0,.2)",
          "&:hover": {
            backgroundColor: "#b90500",
            transform: "translateY(-3px)",
          },
        }}
      >
        <KeyboardArrowUpIcon />
      </IconButton>
    </Box>
  );
}
