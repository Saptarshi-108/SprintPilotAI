package com.sprintpilot.sprintpilot.task;

import com.sprintpilot.sprintpilot.common.CurrentUserService;
import com.sprintpilot.sprintpilot.common.ProjectAccessService;
import com.sprintpilot.sprintpilot.project.Project;
import com.sprintpilot.sprintpilot.project.ProjectMemberRepository;
import com.sprintpilot.sprintpilot.project.ProjectRole;
import com.sprintpilot.sprintpilot.sprint.Sprint;
import com.sprintpilot.sprintpilot.sprint.SprintRepository;
import com.sprintpilot.sprintpilot.user.User;
import com.sprintpilot.sprintpilot.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.sprintpilot.sprintpilot.ai.AiDtos;
import java.util.List;
import java.util.Set;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.FORBIDDEN;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
@Transactional
public class TaskService {
    private static final Set<ProjectRole> ELIGIBLE_ASSIGNEE_ROLES = Set.of(
            ProjectRole.FRONTEND_DEVELOPER,
            ProjectRole.BACKEND_DEVELOPER,
            ProjectRole.FULL_STACK_DEVELOPER,
            ProjectRole.QA_ENGINEER,
            ProjectRole.UI_UX_DESIGNER,
            ProjectRole.DEVOPS_ENGINEER,
            ProjectRole.TEAM_LEAD
    );

    private final TaskRepository tasks;
    private final UserRepository users;
    private final SprintRepository sprints;
    private final ProjectMemberRepository members;
    private final CurrentUserService currentUser;
    private final ProjectAccessService access;

    public TaskService(TaskRepository tasks, UserRepository users, SprintRepository sprints,
                       ProjectMemberRepository members, CurrentUserService currentUser, ProjectAccessService access) {
        this.tasks = tasks;
        this.users = users;
        this.sprints = sprints;
        this.members = members;
        this.currentUser = currentUser;
        this.access = access;
    }

    @Transactional(readOnly = true)
    public List<TaskDtos.TaskResponse> list() {
        User user = currentUser.get();
        return tasks.findAccessibleByUserId(user.getId()).stream()
                .filter(task -> canView(task, user))
                .map(TaskDtos.TaskResponse::from).toList();
    }

    public TaskDtos.TaskResponse create(TaskDtos.TaskRequest request) {
        User actor = currentUser.get();
        Project project = access.requireTaskManager(request.projectId(), actor);
        if (request.sprintId() != null) {
            access.getManageable(request.projectId(), actor);
        }
        if (request.assigneeId() != null && !access.canManageTasks(project, actor)) {
            throw new ResponseStatusException(FORBIDDEN, "Only Project Managers and Scrum Masters can assign tasks");
        }
        Task task = new Task();
        task.setProject(project);
        apply(task, request, true);
        return TaskDtos.TaskResponse.from(tasks.save(task));
    }

    public TaskDtos.TaskResponse update(Long id, TaskDtos.TaskRequest request) {
        Task task = getManageable(id);
        User actor = currentUser.get();
        Project project = access.requireTaskManager(request.projectId(), actor);
        Long existingAssigneeId = task.getAssignee() == null ? null : task.getAssignee().getId();
        boolean assignmentChanged = (existingAssigneeId == null && request.assigneeId() != null)
                || (existingAssigneeId != null && !existingAssigneeId.equals(request.assigneeId()));
        if (assignmentChanged && !access.canManageTasks(project, actor)) {
            throw new ResponseStatusException(FORBIDDEN, "Only Project Managers and Scrum Masters can assign tasks");
        }
        if (!task.getProject().getId().equals(project.getId())) {
            task.setSprint(null);
        }
        task.setProject(project);
        apply(task, request, false);
        return TaskDtos.TaskResponse.from(task);
    }

    public void delete(Long id) { tasks.delete(getManageable(id)); }

    public TaskDtos.TaskResponse updateStatus(Long id, TaskDtos.StatusRequest request) {
        Task task = getViewable(id);
        User user = currentUser.get();
        if (!access.canManageTasks(task.getProject(), user)) {
            throw new ResponseStatusException(
                    FORBIDDEN,
                    "Only Project Managers and Scrum Masters can edit task status"
            );
        }
        task.setStatus(request.status());
        return TaskDtos.TaskResponse.from(task);
    }

    public TaskDtos.TaskResponse updateSprint(Long id, TaskDtos.SprintRequest request) {
        Task task = tasks.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Task not found"));
        access.getManageable(task.getProject().getId(), currentUser.get());
        task.setSprint(resolveSprint(request.sprintId(), task.getProject()));
        return TaskDtos.TaskResponse.from(task);
    }

    public AiDtos.SaveApprovedTasksResponse saveApprovedAiTasks(Long projectId, AiDtos.SaveApprovedTasksRequest request) {
        Project project = access.requireTaskManager(projectId, currentUser.get());
        int created = 0;
        int skipped = 0;
        for (AiDtos.ApprovedTaskDraft draft : request.tasks()) {
            Task.Priority priority = parsePriority(draft.priority());
            String generatedDescription = buildGeneratedDescription(draft);
            boolean duplicate = tasks.existsApprovedDraftDuplicate(projectId, draft.title().trim(),
                    generatedDescription, priority, Task.Status.TODO);
            if (duplicate) {
                skipped++;
                continue;
            }
            Task task = new Task();
            task.setProject(project);
            task.setTitle(draft.title().trim());
            task.setDescription(generatedDescription);
            task.setPriority(priority);
            task.setStatus(Task.Status.TODO);
            task.setAssignee(null);
            task.setSprint(null);
            tasks.save(task);
            created++;
        }
        return new AiDtos.SaveApprovedTasksResponse(created, skipped);
    }

    private void apply(Task task, TaskDtos.TaskRequest request, boolean updateSprint) {
        task.setTitle(request.title().trim());
        task.setDescription(request.description());
        task.setStatus(request.status());
        task.setPriority(request.priority());
        task.setDueDate(request.dueDate());
        task.setAssignee(resolveAssignee(request.assigneeId(), task.getProject()));
        if (updateSprint) {
            task.setSprint(resolveSprint(request.sprintId(), task.getProject()));
        }
    }

    private Task getViewable(Long id) {
        Task task = tasks.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Task not found"));
        User user = currentUser.get();
        access.requireTaskViewer(task.getProject().getId(), user);
        if (!canView(task, user)) {
            throw new ResponseStatusException(FORBIDDEN, "You can only view your assigned tasks");
        }
        return task;
    }

    private Task getManageable(Long id) {
        Task task = tasks.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Task not found"));
        access.requireTaskManager(task.getProject().getId(), currentUser.get());
        return task;
    }

    private boolean canView(Task task, User user) {
        return access.canManageTasks(task.getProject(), user)
                || (task.getAssignee() != null && task.getAssignee().getId().equals(user.getId()));
    }

    private User resolveAssignee(Long userId, Project project) {
        if (userId == null) return null;
        var member = members.findByProjectIdAndUserId(project.getId(), userId)
                .orElseThrow(() -> new ResponseStatusException(BAD_REQUEST, "Assignee must belong to this project"));
        if (!ELIGIBLE_ASSIGNEE_ROLES.contains(member.getRole())) {
            throw new ResponseStatusException(BAD_REQUEST, "Assignee role is not eligible for task execution");
        }
        return users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Assignee not found"));
    }

    private Sprint resolveSprint(Long sprintId, Project project) {
        if (sprintId == null) return null;
        Sprint sprint = sprints.findById(sprintId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Sprint not found"));
        if (!sprint.getProject().getId().equals(project.getId())) {
            throw new ResponseStatusException(BAD_REQUEST, "Sprint must belong to the task project");
        }
        return sprint;
    }

    private Task.Priority parsePriority(String priority) {
        try {
            return Task.Priority.valueOf(priority.trim().toUpperCase());
        } catch (RuntimeException exception) {
            throw new ResponseStatusException(BAD_REQUEST, "Invalid task priority");
        }
    }

    private String buildGeneratedDescription(AiDtos.ApprovedTaskDraft draft) {
        String acceptanceCriteria = String.join("\n- ", draft.acceptanceCriteria().stream()
                .map(String::trim).filter(value -> !value.isBlank()).toList());
        String subtasks = String.join("\n- ", draft.subtasks().stream()
                .map(String::trim).filter(value -> !value.isBlank()).toList());
        if (acceptanceCriteria.isBlank() || subtasks.isBlank()) {
            throw new ResponseStatusException(BAD_REQUEST, "Acceptance criteria and subtasks are required");
        }
        return draft.description().trim() +
                "\n\nComplexity: " + draft.complexity().trim().toUpperCase() +
                "\n\nAcceptance Criteria:\n- " + acceptanceCriteria +
                "\n\nSubtasks:\n- " + subtasks;
    }
}
