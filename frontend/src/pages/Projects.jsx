import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  CircularProgress,
  Alert,
  Checkbox,
  FormControlLabel,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  Paper,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";

const emptyForm = {
  name: "",
  description: "",
  status: "ACTIVE",
};

const priorities = ["LOW", "MEDIUM", "HIGH"];
const complexity = ["LOW", "MEDIUM", "HIGH"];
const toLineItems = (text) =>
  text
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

const toMultiline = (items) => (items || []).join("\n");
const canManageProject = (project) =>
  project?.currentUserRole === "PROJECT_MANAGER" ||
  project?.currentUserRole === "SCRUM_MASTER";

const Projects = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [createdProject, setCreatedProject] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionSource, setSuggestionSource] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [savingApproved, setSavingApproved] = useState(false);

  const [membersOpen, setMembersOpen] = useState(false);
  const [membersLoading, setMembersLoading] = useState(false);
  const [membersSaving, setMembersSaving] = useState(false);
  const [membersError, setMembersError] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectMembers, setProjectMembers] = useState([]);
  const [users, setUsers] = useState([]);
  const [memberForm, setMemberForm] = useState({
    userId: "",
    role: "BACKEND_DEVELOPER",
  });

  const fetchProjects = async () => {
    try {
      setError("");
      const response = await api.get("/projects");
      setProjects(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleOpen = (project = null) => {
    if (project) {
      setEditingId(project.id);
      setForm({
        name: project.name,
        description: project.description || "",
        status: project.status,
      });
    } else {
      setEditingId(null);
      setForm(emptyForm);
    }

    setOpen(true);
  };

  const handleClose = () => {
    if (!saving) setOpen(false);
  };

  const runProjectBreakdown = async (project) => {
    setAiLoading(true);
    setAiError("");
    try {
      const response = await api.post(`/ai/projects/${project.id}/breakdown`);
      const generated = (response.data?.tasks || []).map((task, index) => ({
        key: `${index}-${task.title}`,
        selected: true,
        title: task.title || "",
        description: task.description || "",
        priority: (task.priority || "MEDIUM").toUpperCase(),
        complexity: (task.complexity || "MEDIUM").toUpperCase(),
        acceptanceCriteria: task.acceptanceCriteria || [],
        subtasks: task.subtasks || [],
      }));
      if (generated.length === 0) {
        setAiError("AI returned no valid task suggestions. You can retry.");
      }
      setSuggestionSource(response.data?.source || "");
      setSuggestions(generated);
      setReviewOpen(true);
    } catch (requestError) {
      setAiError(
        requestError.response?.data?.message ||
          "Project was created, but AI task generation failed. You can retry."
      );
      setReviewOpen(true);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveProject = async () => {
    if (!form.name.trim()) {
      setError("Project name is required.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        ...form,
        name: form.name.trim(),
      };

      if (editingId) {
        await api.put(`/projects/${editingId}`, payload);
      } else {
        const response = await api.post("/projects", payload);
        const project = response.data;
        setCreatedProject(project);
        await runProjectBreakdown(project);
      }

      setOpen(false);
      await fetchProjects();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to save project.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project and its related data?")) {
      return;
    }

    try {
      await api.delete(`/projects/${id}`);
      await fetchProjects();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to delete project.");
    }
  };

  const openMembersDialog = async (project) => {
    setSelectedProject(project);
    setMembersOpen(true);
    setMembersError("");
    setMembersLoading(true);
    setProjectMembers([]);
    setUsers([]);
    setMemberForm({ userId: "", role: "BACKEND_DEVELOPER" });
    try {
      const [membersResponse, usersResponse] = await Promise.all([
        api.get(`/projects/${project.id}/members`),
        api.get("/users"),
      ]);
      setProjectMembers(membersResponse.data);
      setUsers(usersResponse.data);
    } catch (requestError) {
      setMembersError(requestError.response?.data?.message || "Failed to load project members.");
    } finally {
      setMembersLoading(false);
    }
  };

  const saveMember = async () => {
    if (!selectedProject || !memberForm.userId) {
      setMembersError("Select an employee to assign.");
      return;
    }

    setMembersSaving(true);
    setMembersError("");
    try {
      await api.post(`/projects/${selectedProject.id}/members`, {
        userId: Number(memberForm.userId),
      });

      const refreshed = await api.get(`/projects/${selectedProject.id}/members`);
      setProjectMembers(refreshed.data);
      setMemberForm({ userId: "", role: "BACKEND_DEVELOPER" });
    } catch (requestError) {
      setMembersError(requestError.response?.data?.message || "Failed to save member.");
    } finally {
      setMembersSaving(false);
    }
  };

  const removeMember = async (userId) => {
    if (!selectedProject) {
      return;
    }
    setMembersSaving(true);
    setMembersError("");
    try {
      await api.delete(`/projects/${selectedProject.id}/members/${userId}`);
      setProjectMembers((previous) =>
        previous.filter((member) => Number(member.userId) !== Number(userId))
      );
    } catch (requestError) {
      setMembersError(requestError.response?.data?.message || "Failed to remove member.");
    } finally {
      setMembersSaving(false);
    }
  };

  const handleTaskDraftChange = (index, field, value) => {
    setSuggestions((previous) =>
      previous.map((item, current) =>
        current === index ? { ...item, [field]: value } : item
      )
    );
  };

  const selectedTasks = useMemo(
    () => suggestions.filter((task) => task.selected),
    [suggestions]
  );

  const saveApprovedTasks = async () => {
    if (!createdProject) {
      setAiError("No project selected for saving approved tasks.");
      return;
    }
    if (selectedTasks.length === 0) {
      setAiError("Select at least one task to save.");
      return;
    }
    setSavingApproved(true);
    setAiError("");
    try {
      const payload = {
        requestId: `${createdProject.id}-${Date.now()}`,
        tasks: selectedTasks.map((task) => ({
          title: task.title.trim(),
          description: task.description.trim(),
          priority: task.priority,
          complexity: task.complexity,
          acceptanceCriteria: task.acceptanceCriteria,
          subtasks: task.subtasks,
        })),
      };
      await api.post(`/projects/${createdProject.id}/ai-tasks/approve`, payload);
      setReviewOpen(false);
      navigate(`/tasks?projectId=${createdProject.id}`);
    } catch (requestError) {
      setAiError(requestError.response?.data?.message || "Failed to save approved tasks.");
    } finally {
      setSavingApproved(false);
    }
  };

  const statusColor = (status) => {
    switch (status) {
      case "ACTIVE":
        return "success";
      case "COMPLETED":
        return "primary";
      case "ON_HOLD":
        return "warning";
      default:
        return "default";
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
          gap: 2,
        }}
      >
        <Typography variant="h4" fontWeight="bold">
          Projects
        </Typography>

        <Button variant="contained" onClick={() => handleOpen()}>
          Create Project
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading ? (
        <CircularProgress />
      ) : projects.length === 0 ? (
        <Typography color="text.secondary">
          No projects found. Create your first project.
        </Typography>
      ) : (
        <Grid container spacing={3}>
          {projects.map((project) => (
            <Grid key={project.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                onClick={() => navigate(`/tasks?projectId=${project.id}`)}
                role="link"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    navigate(`/tasks?projectId=${project.id}`);
                  }
                }}
                sx={{
                  borderRadius: 3,
                  height: "100%",
                  cursor: "pointer",
                  transition: "transform .2s ease, box-shadow .2s ease",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: "0 18px 40px rgba(17,17,17,.14)",
                  },
                }}
              >
                <CardContent>
                  <Typography variant="h6" fontWeight="bold">
                    {project.name}
                  </Typography>

                  <Typography color="text.secondary" sx={{ my: 2, minHeight: 48 }}>
                    {project.description || "No description"}
                  </Typography>

                  <Chip
                    label={project.status?.replaceAll("_", " ")}
                    color={statusColor(project.status)}
                    size="small"
                  />

                  <Box
                    onClick={(event) => event.stopPropagation()}
                    onKeyDown={(event) => event.stopPropagation()}
                    sx={{ display: "flex", gap: 1, mt: 3, flexWrap: "wrap" }}
                  >
                    {canManageProject(project) && (
                      <>
                        <Button variant="outlined" size="small" onClick={() => handleOpen(project)}>
                          Edit
                        </Button>
                        <Button size="small" onClick={() => openMembersDialog(project)}>
                          Manage Members
                        </Button>
                        <Button
                          size="small"
                          onClick={() => navigate(`/tasks?projectId=${project.id}`)}
                        >
                          Assign Tasks
                        </Button>
                        <Button color="error" size="small" onClick={() => handleDelete(project.id)}>
                          Delete
                        </Button>
                      </>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle>{editingId ? "Edit Project" : "Create Project"}</DialogTitle>

        <DialogContent>
          <TextField
            fullWidth
            required
            label="Project Name"
            margin="normal"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />

          <TextField
            fullWidth
            multiline
            rows={3}
            label="Description"
            margin="normal"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />

          <TextField
            select
            fullWidth
            label="Status"
            margin="normal"
            value={form.status}
            onChange={(event) => setForm({ ...form, status: event.target.value })}
          >
            <MenuItem value="ACTIVE">Active</MenuItem>
            <MenuItem value="COMPLETED">Completed</MenuItem>
            <MenuItem value="ON_HOLD">On Hold</MenuItem>
          </TextField>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={saving}>
            Cancel
          </Button>

          <Button variant="contained" onClick={handleSaveProject} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={reviewOpen} onClose={() => !savingApproved && setReviewOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Review AI Task Suggestions</DialogTitle>
        <DialogContent dividers>
          {aiLoading && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <CircularProgress size={18} />
              <Typography>Generating AI task suggestions...</Typography>
            </Box>
          )}

          {aiError && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              {aiError}
            </Alert>
          )}

          {!aiLoading && suggestionSource && (
            <Chip
              size="small"
              sx={{ mb: 2 }}
              color={suggestionSource === "MODEL" ? "success" : "warning"}
              label={`Source: ${suggestionSource}`}
            />
          )}

          {!aiLoading && suggestions.length === 0 && (
            <Typography color="text.secondary">
              No suggestions yet. Retry generation once the project has a valid description.
            </Typography>
          )}

          {suggestions.map((task, index) => (
            <Box key={task.key} sx={{ mb: 3 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={task.selected}
                    onChange={(event) => handleTaskDraftChange(index, "selected", event.target.checked)}
                  />
                }
                label={`Include Task ${index + 1}`}
              />
              <TextField
                fullWidth
                required
                label="Task Title"
                margin="dense"
                value={task.title}
                onChange={(event) => handleTaskDraftChange(index, "title", event.target.value)}
              />
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                margin="dense"
                value={task.description}
                onChange={(event) => handleTaskDraftChange(index, "description", event.target.value)}
              />
              <Grid container spacing={2} sx={{ mt: 0.5 }}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    select
                    label="Priority"
                    value={task.priority}
                    onChange={(event) => handleTaskDraftChange(index, "priority", event.target.value)}
                  >
                    {priorities.map((value) => (
                      <MenuItem key={value} value={value}>
                        {value}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    select
                    label="Complexity"
                    value={task.complexity}
                    onChange={(event) => handleTaskDraftChange(index, "complexity", event.target.value)}
                  >
                    {complexity.map((value) => (
                      <MenuItem key={value} value={value}>
                        {value}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
              </Grid>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Acceptance Criteria (one per line)"
                margin="dense"
                value={toMultiline(task.acceptanceCriteria)}
                onChange={(event) =>
                  handleTaskDraftChange(index, "acceptanceCriteria", toLineItems(event.target.value))
                }
              />
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Subtasks (one per line)"
                margin="dense"
                value={toMultiline(task.subtasks)}
                onChange={(event) => handleTaskDraftChange(index, "subtasks", toLineItems(event.target.value))}
              />
              <Divider sx={{ mt: 2 }} />
            </Box>
          ))}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => createdProject && runProjectBreakdown(createdProject)}
            disabled={aiLoading || savingApproved || !createdProject}
          >
            Retry Generation
          </Button>
          <Button onClick={() => setReviewOpen(false)} disabled={savingApproved}>
            Close
          </Button>
          <Button variant="contained" onClick={saveApprovedTasks} disabled={savingApproved || aiLoading}>
            {savingApproved ? "Saving..." : "Save Approved Tasks"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={membersOpen}
        onClose={() => !membersSaving && setMembersOpen(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>
          Manage Members {selectedProject ? `- ${selectedProject.name}` : ""}
        </DialogTitle>
        <DialogContent dividers>
          {membersError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {membersError}
            </Alert>
          )}

          {membersLoading ? (
            <CircularProgress size={20} />
          ) : (
            <>
              <Box sx={{ display: "flex", gap: 2, alignItems: "center", mb: 2, flexWrap: "wrap" }}>
                <TextField
                  select
                  label="Employee"
                  value={memberForm.userId}
                  sx={{ minWidth: 260 }}
                  onChange={(event) =>
                    setMemberForm({ ...memberForm, userId: event.target.value })
                  }
                >
                  {users
                    .filter((user) =>
                      user.systemRole !== "PROJECT_MANAGER" &&
                      user.allocatedProjectId == null &&
                      !projectMembers.some(
                        (member) => Number(member.userId) === Number(user.id)
                      )
                    )
                    .map((user) => (
                      <MenuItem key={user.id} value={user.id}>
                        {user.name} ({user.jobRole?.replaceAll("_", " ") || "Not Assigned"})
                      </MenuItem>
                    ))}
                </TextField>
                <Button variant="contained" disabled={membersSaving} onClick={saveMember}>
                  Add Member
                </Button>
              </Box>

              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Employee</TableCell>
                      <TableCell>Project Role</TableCell>
                      <TableCell>Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {projectMembers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3} align="center">
                          No project members found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      projectMembers.map((member) => (
                        <TableRow key={`${member.projectId}-${member.userId}`}>
                          <TableCell>{member.user?.name || `User ${member.userId}`}</TableCell>
                          <TableCell>{member.role?.replaceAll("_", " ")}</TableCell>
                          <TableCell>
                            {member.role === "PROJECT_MANAGER" ? (
                              <Typography variant="caption" color="text.secondary">
                                View
                              </Typography>
                            ) : (
                              <Button
                                size="small"
                                color="error"
                                disabled={membersSaving}
                                onClick={() => removeMember(member.userId)}
                              >
                                Remove
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMembersOpen(false)} disabled={membersSaving}>
            Close
          </Button>
          {selectedProject && (
            <Button onClick={() => navigate(`/tasks?projectId=${selectedProject.id}`)}>
              Go to Task Assignment
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Projects;
