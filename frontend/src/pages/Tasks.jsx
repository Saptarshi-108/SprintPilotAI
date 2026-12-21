import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  CircularProgress,
  Alert,
} from "@mui/material";
import { useSearchParams } from "react-router-dom";
import api from "../api/axiosConfig";

const ELIGIBLE_ROLES = new Set([
  "FRONTEND_DEVELOPER",
  "BACKEND_DEVELOPER",
  "FULL_STACK_DEVELOPER",
  "QA_ENGINEER",
  "UI_UX_DESIGNER",
  "DEVOPS_ENGINEER",
  "TEAM_LEAD",
]);

const emptyForm = {
  title: "",
  description: "",
  projectId: "",
  assigneeId: "",
  status: "TODO",
  priority: "MEDIUM",
  dueDate: "",
};
const canManageProject = (project) =>
  project?.currentUserRole === "PROJECT_MANAGER" ||
  project?.currentUserRole === "SCRUM_MASTER";

const Tasks = () => {
  const [searchParams] = useSearchParams();
  const projectFilter = searchParams.get("projectId");
  const sprintFilter = searchParams.get("sprintId");

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [projectMembersMap, setProjectMembersMap] = useState({});
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchTasks = async () => {
    const response = await api.get("/tasks");
    setTasks(response.data);
  };

  const loadProjectMembers = async (projectIds) => {
    const entries = await Promise.all(
      projectIds.map(async (projectId) => {
        try {
          const response = await api.get(`/projects/${projectId}/members`);
          return [projectId, response.data];
        } catch {
          return [projectId, []];
        }
      })
    );
    setProjectMembersMap(Object.fromEntries(entries));
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const [taskResponse, projectResponse, userResponse] = await Promise.all([
          api.get("/tasks"),
          api.get("/projects"),
          api.get("/users"),
        ]);

        setTasks(taskResponse.data);
        setProjects(projectResponse.data);
        setUsers(userResponse.data);
        await loadProjectMembers(projectResponse.data.map((project) => project.id));
      } catch {
        setError("Failed to load tasks, projects, or users.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const getEligibleAssignees = (projectId) => {
    const members = projectMembersMap[Number(projectId)] || [];
    return members.filter((member) => ELIGIBLE_ROLES.has(member.role));
  };

  const handleOpen = (task = null) => {
    if (task) {
      setEditingId(task.id);
      setForm({
        title: task.title || "",
        description: task.description || "",
        projectId: task.projectId ?? task.project?.id ?? "",
        assigneeId: task.assigneeId ?? task.assignee?.id ?? "",
        status: task.status || "TODO",
        priority: task.priority || "MEDIUM",
        dueDate: task.dueDate || "",
      });
    } else {
      setEditingId(null);
      setForm({
        ...emptyForm,
        projectId: projectFilter || "",
      });
    }

    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.projectId) {
      setError("Task title and project are required.");
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      title: form.title.trim(),
      description: form.description,
      projectId: Number(form.projectId),
      assigneeId: form.assigneeId ? Number(form.assigneeId) : null,
      status: form.status,
      priority: form.priority,
      dueDate: form.dueDate || null,
    };

    try {
      if (editingId) {
        await api.put(`/tasks/${editingId}`, payload);
      } else {
        await api.post("/tasks", payload);
      }

      setOpen(false);
      await fetchTasks();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to save task.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await api.delete(`/tasks/${id}`);
      await fetchTasks();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to delete task.");
    }
  };

  const handleStatusChange = async (task, status) => {
    try {
      await api.patch(`/tasks/${task.id}/status`, { status });
      await fetchTasks();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to update task status.");
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "HIGH":
        return "error";
      case "MEDIUM":
        return "warning";
      case "LOW":
        return "success";
      default:
        return "default";
    }
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesProject = !projectFilter
        || Number(task.projectId ?? task.project?.id) === Number(projectFilter);
      const matchesSprint = !sprintFilter
        || Number(task.sprintId ?? task.sprint?.id) === Number(sprintFilter);
      return matchesProject && matchesSprint;
    });
  }, [tasks, projectFilter, sprintFilter]);

  const eligibleAssignees = useMemo(
    () => getEligibleAssignees(form.projectId),
    [form.projectId, projectMembersMap]
  );

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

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
          Tasks
        </Typography>

        {projects.some(canManageProject) && (
          <Button variant="contained" onClick={() => handleOpen()}>
            Create Task
          </Button>
        )}
      </Box>

      {projectFilter && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Showing tasks for project ID {projectFilter}
          {sprintFilter ? ` and sprint ID ${sprintFilter}` : ""}.
          Developers see only tasks assigned to them.
        </Alert>
      )}

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Task</TableCell>
              <TableCell>Project</TableCell>
              <TableCell>Assignee</TableCell>
              <TableCell>Priority</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredTasks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No tasks found.
                </TableCell>
              </TableRow>
            ) : (
              filteredTasks.map((task) => (
                <TableRow key={task.id} hover>
                  <TableCell>{task.title}</TableCell>

                  <TableCell>
                    {task.project?.name ||
                      projects.find((project) => project.id === task.projectId)?.name ||
                      "-"}
                  </TableCell>

                  <TableCell>
                    {task.assignee?.name ||
                      users.find((user) => user.id === task.assigneeId)?.name ||
                      "Unassigned"}
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={task.priority}
                      color={getPriorityColor(task.priority)}
                      size="small"
                    />
                  </TableCell>

                  <TableCell>
                    {canManageProject(projects.find((project) =>
                      project.id === Number(task.projectId ?? task.project?.id))) ? (
                      <TextField
                        select
                        size="small"
                        value={task.status}
                        onChange={(event) => handleStatusChange(task, event.target.value)}
                        sx={{ minWidth: 145 }}
                      >
                        <MenuItem value="TODO">To Do</MenuItem>
                        <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                        <MenuItem value="DONE">Done</MenuItem>
                      </TextField>
                    ) : (
                      <Chip label={task.status} size="small" />
                    )}
                  </TableCell>

                  <TableCell>{task.dueDate || "-"}</TableCell>

                  <TableCell>
                    {canManageProject(projects.find((project) =>
                      project.id === Number(task.projectId ?? task.project?.id))) && (
                      <>
                        <Button size="small" onClick={() => handleOpen(task)}>
                          Edit
                        </Button>
                        <Button size="small" color="error" onClick={() => handleDelete(task.id)}>
                          Delete
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog
        open={open}
        onClose={() => !saving && setOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>{editingId ? "Edit Task" : "Create Task"}</DialogTitle>

        <DialogContent>
          <TextField
            fullWidth
            required
            label="Task Title"
            margin="normal"
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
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
            required
            label="Project"
            margin="normal"
            value={form.projectId}
            onChange={(event) => setForm({ ...form, projectId: event.target.value, assigneeId: "" })}
          >
            {projects.filter(canManageProject).map((project) => (
              <MenuItem key={project.id} value={project.id}>
                {project.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            fullWidth
            label="Assignee"
            margin="normal"
            value={form.assigneeId}
            disabled={!canManageProject(projects.find(
              (project) => project.id === Number(form.projectId)
            ))}
            onChange={(event) => setForm({ ...form, assigneeId: event.target.value })}
          >
            <MenuItem value="">Unassigned</MenuItem>
            {eligibleAssignees.map((member) => (
              <MenuItem key={member.userId} value={member.userId}>
                {member.user?.name || `User ${member.userId}`} ({member.role.replaceAll("_", " ")})
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            fullWidth
            label="Priority"
            margin="normal"
            value={form.priority}
            onChange={(event) => setForm({ ...form, priority: event.target.value })}
          >
            <MenuItem value="LOW">Low</MenuItem>
            <MenuItem value="MEDIUM">Medium</MenuItem>
            <MenuItem value="HIGH">High</MenuItem>
          </TextField>

          <TextField
            select
            fullWidth
            label="Status"
            margin="normal"
            value={form.status}
            onChange={(event) => setForm({ ...form, status: event.target.value })}
          >
            <MenuItem value="TODO">To Do</MenuItem>
            <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
            <MenuItem value="DONE">Done</MenuItem>
          </TextField>

          <TextField
            fullWidth
            type="date"
            label="Due Date"
            margin="normal"
            value={form.dueDate}
            onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </DialogContent>

        <DialogActions>
          <Button disabled={saving} onClick={() => setOpen(false)}>
            Cancel
          </Button>

          <Button variant="contained" disabled={saving} onClick={handleSave}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Tasks;
