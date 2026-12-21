import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Grid,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const subject = encodeURIComponent(`SprintPilot enquiry from ${form.get("name")}`);
    const body = encodeURIComponent(
      `Name: ${form.get("name")}\nEmail: ${form.get("email")}\n\n${form.get("message")}`
    );
    window.location.href = `mailto:support@sprintpilot.ai?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Box
        sx={{
          bgcolor: "#111",
          color: "white",
          px: { xs: 2.5, md: 7 },
          pt: { xs: 3, md: 4 },
          pb: { xs: 7, md: 10 },
        }}
      >
        <Button
          component={Link}
          to="/"
          startIcon={<ArrowBackIcon />}
          sx={{ color: "white", mb: { xs: 6, md: 9 } }}
        >
          Back to home
        </Button>
        <Typography variant="overline" color="primary" sx={{ fontWeight: 900, letterSpacing: ".2em" }}>
          Contact SprintPilot
        </Typography>
        <Typography
          variant="h1"
          className="motion-reveal"
          sx={{
            mt: 2,
            maxWidth: 1050,
            fontSize: { xs: "3.5rem", md: "7rem" },
            lineHeight: .87,
            letterSpacing: "-.07em",
            fontWeight: 950,
            textTransform: "uppercase",
          }}
        >
          Let’s move your next project
          <Box component="span" sx={{ color: "#e10600" }}> forward.</Box>
        </Typography>
      </Box>

      <Box sx={{ px: { xs: 2, md: 5 }, py: { xs: 7, md: 10 } }}>
        <Grid container spacing={{ xs: 5, md: 8 }}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Typography variant="h3" sx={{ lineHeight: 1.05 }}>
              Have an idea, question, or challenge?
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 3, lineHeight: 1.8, maxWidth: 520 }}>
              Tell us what you are building and how your team works. We’ll help you
              understand how SprintPilot AI can support your project planning and delivery.
            </Typography>
            <Box sx={{ mt: 6, borderLeft: "6px solid #e10600", pl: 3 }}>
              <Typography variant="overline" color="text.secondary">
                Email
              </Typography>
              <Typography
                component="a"
                href="mailto:support@sprintpilot.ai"
                sx={{ display: "block", fontWeight: 800, color: "text.primary", textDecoration: "none" }}
              >
                support@sprintpilot.ai
              </Typography>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, md: 7 }}>
            <Paper
              component="form"
              onSubmit={handleSubmit}
              className="motion-reveal-delay"
              elevation={0}
              sx={{ p: { xs: 3, md: 5 }, border: "1px solid", borderColor: "divider" }}
            >
              {submitted && (
                <Alert severity="info" sx={{ mb: 3 }}>
                  Your email application has been opened with the message ready to send.
                </Alert>
              )}
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField fullWidth required name="name" label="Full name" />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField fullWidth required name="email" type="email" label="Email address" />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    required
                    multiline
                    minRows={7}
                    name="message"
                    label="How can we help?"
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    endIcon={<ArrowOutwardIcon />}
                    sx={{ minHeight: 56, px: 4 }}
                  >
                    Send Message
                  </Button>
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}
