import { useEffect, useState } from "react";
import {
  Box, Typography, Button, Card, CardContent, Grid,
  TextField, MenuItem, Dialog, DialogTitle, DialogContent,
  DialogActions, LinearProgress, Chip, Alert,
  CircularProgress, List, ListItem, ListItemText,
  IconButton
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import api from "../api/axiosConfig";
import { useNavigate } from "react-router-dom";

const ROLES = [
  "PRODUCT_OWNER",
  "SCRUM_MASTER",
  "FRONTEND_DEVELOPER",
  "BACKEND_DEVELOPER",
  "FULL_STACK_DEVELOPER",
  "QA_ENGINEER",
  "UI_UX_DESIGNER",
  "DEVOPS_ENGINEER",
];

const emptySprint = {
  name: "",
  goal: "",
  projectId: "",
  startDate: "",
  endDate: "",
};

export default function Sprints() {
  const navigate = useNavigate();
  const [sprints, setSprints] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [members, setMembers] = useState([]);

  const [selectedSprint, setSelectedSprint] = useState(null);
  const [form, setForm] = useState(emptySprint);

  const [memberForm, setMemberForm] = useState({
    userId: "",
    role: "BACKEND_DEVELOPER",
  });

  const [openSprint, setOpenSprint] = useState(false);
  const [openMembers, setOpenMembers] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const [s, p, t, u] = await Promise.all([
        api.get("/sprints"),
        api.get("/projects"),
        api.get("/tasks"),
        api.get("/users"),
      ]);

      setSprints(s.data);
      setProjects(p.data);
      setTasks(t.data);
      setUsers(u.data);
    } catch {
      setError("Failed to load sprint information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const createSprint = async () => {
    if (
      !form.name.trim() ||
      !form.projectId ||
      !form.startDate ||
      !form.endDate
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (form.endDate < form.startDate) {
      setError("End date cannot be before start date.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await api.post("/sprints", {
        ...form,
        name: form.name.trim(),
        projectId: Number(form.projectId),
      });

      setOpenSprint(false);
      setForm(emptySprint);
      await loadData();
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
        "Failed to create sprint."
      );
    } finally {
      setSaving(false);
    }
  };

  const getSprintTasks = (sprintId) =>
    tasks.filter(
      (task) =>
        Number(task.sprintId ?? task.sprint?.id) ===
        Number(sprintId)
    );

  const getProgress = (sprintId) => {
    const sprintTasks = getSprintTasks(sprintId);

    if (sprintTasks.length === 0) return 0;

    const completed = sprintTasks.filter(
      (task) => task.status === "DONE"
    ).length;

    return Math.round(
      (completed / sprintTasks.length) * 100
    );
  };

  const assignTask = async (taskId, sprintId) => {
    try {
      await api.patch(`/tasks/${taskId}/sprint`, {
        sprintId: Number(sprintId),
      });

      await loadData();
    } catch {
      setError("Failed to assign task to sprint.");
    }
  };

  const openMemberDialog = async (sprint) => {
    setSelectedSprint(sprint);
    setMembers([]);
    setMemberForm({
      userId: "",
      role: "BACKEND_DEVELOPER",
    });

    setOpenMembers(true);

    try {
      const response = await api.get(
        `/sprints/${sprint.id}/members`
      );

      setMembers(response.data);
    } catch {
      setError("Failed to load sprint members.");
    }
  };

  const assignMember = async () => {
    if (!memberForm.userId || !selectedSprint) return;

    setSaving(true);
    setError("");

    try {
      const existing = members.find(
        (m) =>
          Number(m.userId ?? m.user?.id) ===
          Number(memberForm.userId)
      );

      if (existing) {
        await api.put(
          `/sprints/${selectedSprint.id}/members/${memberForm.userId}`,
          { role: memberForm.role }
        );
      } else {
        await api.post(
          `/sprints/${selectedSprint.id}/members`,
          {
            userId: Number(memberForm.userId),
            role: memberForm.role,
          }
        );
      }

      const response = await api.get(
        `/sprints/${selectedSprint.id}/members`
      );

      setMembers(response.data);

      setMemberForm({
        userId: "",
        role: "BACKEND_DEVELOPER",
      });
    } catch {
      setError("Failed to assign sprint member.");
    } finally {
      setSaving(false);
    }
  };

  const removeMember = async (userId) => {
    try {
      await api.delete(
        `/sprints/${selectedSprint.id}/members/${userId}`
      );

      setMembers((prev) =>
        prev.filter(
          (m) =>
            Number(m.userId ?? m.user?.id) !==
            Number(userId)
        )
      );
    } catch {
      setError("Failed to remove sprint member.");
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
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
        }}
      >
        <Typography variant="h4" fontWeight="bold">
          Sprints
        </Typography>

        <Button
          variant="contained"
          onClick={() => setOpenSprint(true)}
        >
          Create Sprint
        </Button>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {sprints.map((sprint) => {
          const sprintTasks = getSprintTasks(sprint.id);
          const progress = getProgress(sprint.id);

          const availableTasks = tasks.filter(
            (task) =>
              Number(task.projectId ?? task.project?.id) ===
                Number(sprint.projectId ?? sprint.project?.id) &&
              task.sprintId == null &&
              task.sprint?.id == null
          );

          return (
            <Grid key={sprint.id} size={{ xs: 12, md: 6 }}>
              <Card
                role="link"
                tabIndex={0}
                onClick={() =>
                  navigate(`/tasks?projectId=${sprint.projectId}&sprintId=${sprint.id}`)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    navigate(`/tasks?projectId=${sprint.projectId}&sprintId=${sprint.id}`);
                  }
                }}
                sx={{
                  borderRadius: 3,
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
                    {sprint.name}
                  </Typography>

                  <Typography
                    color="text.secondary"
                    sx={{ my: 1 }}
                  >
                    {sprint.goal}
                  </Typography>

                  <Typography variant="body2">
                    {sprint.startDate} to {sprint.endDate}
                  </Typography>

                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2">
                      Progress: {progress}%
                    </Typography>

                    <LinearProgress
                      variant="determinate"
                      value={progress}
                      sx={{
                        height: 10,
                        borderRadius: 5,
                        mt: 1,
                      }}
                    />
                  </Box>

                  <Typography
                    sx={{ mt: 2 }}
                    fontWeight="bold"
                  >
                    Sprint Tasks ({sprintTasks.length})
                  </Typography>

                  {sprintTasks.map((task) => (
                    <Box
                      key={task.id}
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mt: 1,
                        gap: 1,
                      }}
                    >
                      <Typography variant="body2">
                        {task.title}
                      </Typography>

                      <Chip
                        label={task.status}
                        color={
                          task.status === "DONE"
                            ? "success"
                            : "default"
                        }
                        size="small"
                      />
                    </Box>
                  ))}

                  <TextField
                    onClick={(event) => event.stopPropagation()}
                    select
                    fullWidth
                    size="small"
                    label="Add Task to Sprint"
                    value=""
                    onChange={(e) =>
                      assignTask(e.target.value, sprint.id)
                    }
                    sx={{ mt: 2 }}
                  >
                    {availableTasks.map((task) => (
                      <MenuItem
                        key={task.id}
                        value={task.id}
                      >
                        {task.title}
                      </MenuItem>
                    ))}
                  </TextField>

                  <Button
                    onClickCapture={(event) => event.stopPropagation()}
                    variant="outlined"
                    sx={{ mt: 2 }}
                    onClick={() => openMemberDialog(sprint)}
                  >
                    Manage Sprint Members
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Create Sprint Dialog */}
      <Dialog
        open={openSprint}
        onClose={() => !saving && setOpenSprint(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Create Sprint</DialogTitle>

        <DialogContent>
          <TextField
            fullWidth
            required
            label="Sprint Name"
            margin="normal"
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
          />

          <TextField
            fullWidth
            label="Sprint Goal"
            margin="normal"
            value={form.goal}
            onChange={(e) =>
              setForm({ ...form, goal: e.target.value })
            }
          />

          <TextField
            select
            fullWidth
            required
            label="Project"
            margin="normal"
            value={form.projectId}
            onChange={(e) =>
              setForm({ ...form, projectId: e.target.value })
            }
          >
            {projects.map((project) => (
              <MenuItem
                key={project.id}
                value={project.id}
              >
                {project.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            required
            type="date"
            label="Start Date"
            margin="normal"
            value={form.startDate}
            onChange={(e) =>
              setForm({
                ...form,
                startDate: e.target.value,
              })
            }
            slotProps={{
              inputLabel: { shrink: true },
            }}
          />

          <TextField
            fullWidth
            required
            type="date"
            label="End Date"
            margin="normal"
            value={form.endDate}
            onChange={(e) =>
              setForm({
                ...form,
                endDate: e.target.value,
              })
            }
            slotProps={{
              inputLabel: { shrink: true },
            }}
          />
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setOpenSprint(false)}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            disabled={saving}
            onClick={createSprint}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Sprint Members Dialog */}
      <Dialog
        open={openMembers}
        onClose={() => !saving && setOpenMembers(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          Sprint Members: {selectedSprint?.name}
        </DialogTitle>

        <DialogContent>
          <TextField
            select
            fullWidth
            label="Select User"
            margin="normal"
            value={memberForm.userId}
            onChange={(e) =>
              setMemberForm({
                ...memberForm,
                userId: e.target.value,
              })
            }
          >
            {users.map((user) => (
              <MenuItem key={user.id} value={user.id}>
                {user.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            fullWidth
            label="Sprint Role"
            margin="normal"
            value={memberForm.role}
            onChange={(e) =>
              setMemberForm({
                ...memberForm,
                role: e.target.value,
              })
            }
          >
            {ROLES.map((role) => (
              <MenuItem key={role} value={role}>
                {role.replaceAll("_", " ")}
              </MenuItem>
            ))}
          </TextField>

          <Button
            fullWidth
            variant="contained"
            sx={{ mt: 2 }}
            disabled={saving || !memberForm.userId}
            onClick={assignMember}
          >
            Assign / Update Role
          </Button>

          <Typography
            variant="h6"
            sx={{ mt: 3, mb: 1 }}
          >
            Assigned Members
          </Typography>

          <List>
            {members.map((member) => {
              const userId =
                member.userId ?? member.user?.id;

              const user = users.find(
                (u) => Number(u.id) === Number(userId)
              );

              return (
                <ListItem
                  key={userId}
                  secondaryAction={
                    <IconButton
                      edge="end"
                      color="error"
                      aria-label={`Remove ${user?.name || "member"}`}
                      onClick={() => removeMember(userId)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  }
                >
                  <ListItemText
                    primary={user?.name || "Unknown User"}
                    secondary={member.role?.replaceAll("_", " ")}
                  />
                </ListItem>
              );
            })}
          </List>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setOpenMembers(false)}
            disabled={saving}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}