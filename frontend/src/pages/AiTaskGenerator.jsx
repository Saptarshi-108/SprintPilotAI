import { useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Chip,
  CircularProgress,
  Alert,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import api from "../api/axiosConfig";

const AITaskGenerator = () => {
  const [title, setTitle] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generateTask = async () => {
    if (!title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await api.post("/ai/task-breakdown", {
        title: title.trim(),
      });

      const data = response.data;

      if (!data) {
        throw new Error("EMPTY_AI_RESPONSE");
      }

      setResult(data);
    } catch (requestError) {
      const backendMessage = typeof requestError?.response?.data === "string"
        ? requestError.response.data
        : requestError?.response?.data?.message;
      if (requestError?.response?.status === 400 && backendMessage) {
        setError(backendMessage);
      } else {
        setError("Unable to generate task details. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const complexityColor = (complexity) => {
    switch (complexity?.toUpperCase()) {
      case "LOW":
        return "success";
      case "MEDIUM":
        return "warning";
      case "HIGH":
        return "error";
      default:
        return "default";
    }
  };

  const estimateWithBuffer = (complexity) => {
    const level = (complexity || "").toUpperCase();
    if (level === "HIGH") return "16h + 4h buffer (20h)";
    if (level === "MEDIUM") return "8h + 2h buffer (10h)";
    if (level === "LOW") return "4h + 1h buffer (5h)";
    return "Not applicable";
  };

  const totalTimeRequired = (complexity, subtaskCount) => {
    const level = (complexity || "").toUpperCase();
    if (!subtaskCount || subtaskCount <= 0) {
      return "Not applicable";
    }
    if (level === "HIGH") {
      const base = 16 * subtaskCount;
      const buffer = 4 * subtaskCount;
      return `${base}h + ${buffer}h buffer (${base + buffer}h)`;
    }
    if (level === "MEDIUM") {
      const base = 8 * subtaskCount;
      const buffer = 2 * subtaskCount;
      return `${base}h + ${buffer}h buffer (${base + buffer}h)`;
    }
    if (level === "LOW") {
      const base = 4 * subtaskCount;
      const buffer = 1 * subtaskCount;
      return `${base}h + ${buffer}h buffer (${base + buffer}h)`;
    }
    return "Not applicable";
  };

  const subtasks = Array.isArray(result?.subtasks) && result.subtasks.length > 0
    ? result.subtasks
    : ["Not applicable"];
  const acceptanceCriteria = Array.isArray(result?.acceptanceCriteria) && result.acceptanceCriteria.length > 0
    ? result.acceptanceCriteria
    : ["Not applicable"];
  const projectComplexity = result?.complexity || "Not applicable";
  const projectTotalTime = result?.totalEstimatedTime || totalTimeRequired(result?.complexity, Array.isArray(result?.subtasks) ? result.subtasks.length : 0);

  const taskDescription = typeof result?.description === "string" && result.description.trim()
    ? result.description
    : "Not applicable";

  const complexityChipColor =
    projectComplexity === "Not applicable"
      ? "default"
      : complexityColor(projectComplexity);

  const tableRows = Array.isArray(result?.taskItems) && result.taskItems.length > 0
    ? result.taskItems.map((item) => ({
      task: item?.task || "Not applicable",
      complexity: item?.complexity || "Not applicable",
      taskTime: item?.estimatedTime || "Not applicable",
      acceptance: item?.acceptanceCriteria || "Not applicable",
    }))
    : subtasks.map((subtask, index) => ({
      task: subtask || "Not applicable",
      complexity: projectComplexity,
      taskTime: estimateWithBuffer(result?.complexity),
      acceptance:
        acceptanceCriteria[index] ||
        acceptanceCriteria[0] ||
        "Not applicable",
    }));

  const summaryRows = [
    { label: "Estimated Time Required (with Buffer)", value: projectTotalTime },
    { label: "Estimated Time of Completion", value: result?.estimatedCompletionDate || "Not applicable" },
    { label: "Project Complexity", value: projectComplexity },
  ];

  const shouldShowResult = result;

  const errorMessage = error;

  const shouldShowGuidance = true;

  const shouldShowDescription = taskDescription !== "Not applicable";

  const shouldShowComplexitySection = projectComplexity !== "Not applicable";

  const shouldShowSummaryTable = true;

  const shouldShowBreakdownTable = true;

  const shouldShowAlert = true;

  const shouldShowLoading = loading;

  const shouldDisableButton = loading || !title.trim();

  const shouldShowError = Boolean(errorMessage);

  const shouldShowDetails = shouldShowResult;

  const shouldRenderTitle = true;

  const shouldRenderSubtitle = true;

  const shouldRenderInputCard = true;

  const shouldRenderTaskBreakdown = shouldShowDetails;

  const shouldRenderInfoAlert = shouldShowAlert && shouldShowGuidance;

  const shouldRenderEstimatedComplexity = shouldShowComplexitySection;

  const shouldRenderDescription = shouldShowDescription;

  const shouldRenderSummary = shouldShowSummaryTable;

  const shouldRenderBreakdown = shouldShowBreakdownTable;

  const shouldRenderError = shouldShowError;

  const shouldRenderLoadingSpinner = shouldShowLoading;

  const shouldRenderGenerateButton = true;

  const buttonLabel = loading ? "Generating..." : "Generate with AI";

  const promptHelperText = undefined;

  const shouldShowPromptHelper = Boolean(promptHelperText);

  const promptHelper = promptHelperText || "";

  const generatedHeading = "Generated Task Breakdown";

  const summaryHeading = "Project Summary";

  const breakdownHeading = "Task Breakdown Table";

  const estimatedComplexityHeading = "Estimated Complexity";

  const descriptionHeading = "Task Description";

  const taskColumnHeading = "Subtasks Required";

  const complexityColumnHeading = "Task Complexity";

  const timeColumnHeading = "Approx. Time (with Buffer)";

  const acceptanceColumnHeading = "Acceptance Criteria";

  const summaryLabelColumn = "Field";

  const summaryValueColumn = "Value";

  const promptPlaceholder = "Example: Build login and registration module";

  const inputLabel = "Task / Project Prompt";

  const generateHeading = "Generate Task Breakdown";

  const introText = "Generate project-oriented task breakdowns with subtasks, acceptance criteria, complexity, and time estimates.";

  const infoAlertText = "AI-generated estimates should be reviewed before using them for sprint planning.";

  const shouldRenderComponent = true;

  if (!shouldRenderComponent) {
    return null;
  };

  return (
    <Box
      sx={{
        p: { xs: 2, md: 4 },
        maxWidth: 1000,
        mx: "auto",
      }}
    >
      {shouldRenderTitle && (
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        AI Task Assistant
      </Typography>
      )}

      {shouldRenderSubtitle && (
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        {introText}
      </Typography>
      )}

      {shouldRenderInputCard && (
      <Paper elevation={2} sx={{ p: 3, borderRadius: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>{generateHeading}</Typography>

        <TextField
          fullWidth
          required
          label={inputLabel}
          placeholder={promptPlaceholder}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={loading}
          margin="normal"
          inputProps={{ maxLength: 300 }}
          helperText={shouldShowPromptHelper ? promptHelper : undefined}
          error={false}
        />

        {shouldRenderGenerateButton && (
        <Button variant="contained" size="large" onClick={generateTask} disabled={shouldDisableButton} sx={{ mt: 2 }}>
          {shouldRenderLoadingSpinner ? (
            <>
              <CircularProgress size={20} color="inherit" sx={{ mr: 1 }} />
              {buttonLabel}
            </>
          ) : (
            buttonLabel
          )}
        </Button>
        )}
      </Paper>
      )}

      {shouldRenderError && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          onClose={() => setError("")}
        >
          {errorMessage}
        </Alert>
      )}

      {shouldRenderTaskBreakdown && (
        <Card
          elevation={2}
          sx={{ borderRadius: 3 }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography
              variant="h5"
              fontWeight="bold"
              gutterBottom
            >
              {generatedHeading}
            </Typography>

            <Divider sx={{ my: 2 }} />

            {shouldRenderSummary && (
              <>
                <Typography variant="h6" sx={{ mb: 1 }}>
                  {summaryHeading}
                </Typography>
                <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>{summaryLabelColumn}</TableCell>
                        <TableCell>{summaryValueColumn}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {summaryRows.map((row) => (
                        <TableRow key={row.label}>
                          <TableCell>{row.label}</TableCell>
                          <TableCell>{row.value || "Not applicable"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </>
            )}

            {shouldRenderDescription && (
              <>
                <Typography variant="h6" gutterBottom>
                  {descriptionHeading}
                </Typography>
                <Typography sx={{ mb: 3, whiteSpace: "pre-wrap" }}>
                  {taskDescription}
                </Typography>
                <Divider sx={{ my: 2 }} />
              </>
            )}

            {shouldRenderBreakdown && (
              <>
                <Typography variant="h6" sx={{ mb: 1 }}>
                  {breakdownHeading}
                </Typography>
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>{taskColumnHeading}</TableCell>
                        <TableCell>{complexityColumnHeading}</TableCell>
                        <TableCell>{timeColumnHeading}</TableCell>
                        <TableCell>{acceptanceColumnHeading}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {tableRows.map((row, index) => (
                        <TableRow key={`${row.task}-${index}`}>
                          <TableCell>{row.task || "Not applicable"}</TableCell>
                          <TableCell>{row.complexity || "Not applicable"}</TableCell>
                          <TableCell>{row.taskTime || "Not applicable"}</TableCell>
                          <TableCell>{row.acceptance || "Not applicable"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </>
            )}

            <Divider sx={{ my: 2 }} />

            {shouldRenderEstimatedComplexity && (
              <>
                <Typography variant="h6" gutterBottom>
                  {estimatedComplexityHeading}
                </Typography>
                <Chip
                  label={projectComplexity}
                  color={complexityChipColor}
                  sx={{ fontWeight: "bold" }}
                />
              </>
            )}

            {shouldRenderInfoAlert && (
              <Alert severity="info" sx={{ mt: 3 }}>
                {infoAlertText}
              </Alert>
            )}
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default AITaskGenerator;