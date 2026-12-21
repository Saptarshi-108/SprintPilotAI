package com.sprintpilot.sprintpilot.user;

import com.sprintpilot.sprintpilot.common.CurrentUserService;
import com.sprintpilot.sprintpilot.project.Project;
import com.sprintpilot.sprintpilot.project.ProjectMember;
import com.sprintpilot.sprintpilot.project.ProjectMemberRepository;
import com.sprintpilot.sprintpilot.project.ProjectRepository;
import com.sprintpilot.sprintpilot.project.ProjectRole;
import com.sprintpilot.sprintpilot.task.Task;
import com.sprintpilot.sprintpilot.task.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ProfileService {
    private final CurrentUserService currentUser;
    private final ProjectRepository projects;
    private final ProjectMemberRepository projectMembers;
    private final TaskRepository tasks;

    public ProfileService(CurrentUserService currentUser, ProjectRepository projects,
                          ProjectMemberRepository projectMembers, TaskRepository tasks) {
        this.currentUser = currentUser;
        this.projects = projects;
        this.projectMembers = projectMembers;
        this.tasks = tasks;
    }

    public ProfileSummary getSummary() {
        User user = currentUser.get();
        Project currentProject = projects.findAccessibleByUserId(user.getId()).stream()
                .filter(project -> project.getStatus() == Project.Status.ACTIVE)
                .findFirst()
                .orElseGet(() -> projects.findAccessibleByUserId(user.getId()).stream().findFirst().orElse(null));

        ProjectRole projectRole = null;
        if (currentProject != null) {
            if (currentProject.getCreatedBy().getId().equals(user.getId())) {
                projectRole = ProjectRole.PROJECT_MANAGER;
            } else {
                projectRole = projectMembers.findByProjectIdAndUserId(currentProject.getId(), user.getId())
                        .map(ProjectMember::getRole)
                        .orElse(null);
            }
        }

        long assigned = tasks.countByAssigneeId(user.getId());
        long completed = tasks.countByAssigneeIdAndStatus(user.getId(), Task.Status.DONE);
        double completionPercentage = assigned == 0 ? 0d : (completed * 100d) / assigned;
        String currentProjectManager = currentProject != null ? currentProject.getCreatedBy().getName() : null;
        if (projectRole == ProjectRole.PROJECT_MANAGER) {
            currentProjectManager = null;
        }

        return new ProfileSummary(
                user.getName(),
                projectRole != null ? projectRole.name() : user.getSystemRole().name(),
                currentProject != null ? currentProject.getName() : null,
                assigned,
                completed,
                completionPercentage,
                currentProjectManager
        );
    }

    public record ProfileSummary(
            String name,
            String role,
            String projectAllotted,
            long tasksAssigned,
            long tasksCompleted,
            double tasksCompletedPercentage,
            String currentProjectManager
    ) {
    }
}
