package com.sprintpilot.sprintpilot.dashboard;

import com.sprintpilot.sprintpilot.common.CurrentUserService;
import com.sprintpilot.sprintpilot.common.ProjectAccessService;
import com.sprintpilot.sprintpilot.project.ProjectRepository;
import com.sprintpilot.sprintpilot.task.Task;
import com.sprintpilot.sprintpilot.task.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class DashboardService {
    private final ProjectRepository projects;
    private final TaskRepository tasks;
    private final CurrentUserService currentUser;
    private final ProjectAccessService access;

    public DashboardService(ProjectRepository projects, TaskRepository tasks, CurrentUserService currentUser,
                            ProjectAccessService access) {
        this.projects = projects;
        this.tasks = tasks;
        this.currentUser = currentUser;
        this.access = access;
    }

    public DashboardResponse get() {
        Long userId = currentUser.get().getId();
        var user = currentUser.get();
        List<Task> accessibleTasks = tasks.findAccessibleByUserId(userId).stream()
                .filter(task -> task.getProject().getCreatedBy().getId().equals(user.getId())
                        || task.getAssignee() != null && task.getAssignee().getId().equals(user.getId())
                        || access.canManageTasks(task.getProject(), user))
                .toList();
        long completed = accessibleTasks.stream().filter(task -> task.getStatus() == Task.Status.DONE).count();
        List<Task> sprintTasks = accessibleTasks.stream().filter(task -> task.getSprint() != null).toList();
        long sprintDone = sprintTasks.stream().filter(task -> task.getStatus() == Task.Status.DONE).count();
        int sprintProgress = sprintTasks.isEmpty() ? 0 : Math.round((sprintDone * 100f) / sprintTasks.size());
        return new DashboardResponse(projects.findAccessibleByUserId(userId).size(), accessibleTasks.size(),
                completed, accessibleTasks.size() - completed, sprintProgress);
    }

    public record DashboardResponse(long totalProjects, long totalTasks, long completedTasks,
                                    long pendingTasks, int sprintProgress) {}

}
