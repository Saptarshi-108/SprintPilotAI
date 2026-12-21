package com.sprintpilot.sprintpilot.common;

import com.sprintpilot.sprintpilot.project.Project;
import com.sprintpilot.sprintpilot.project.ProjectMember;
import com.sprintpilot.sprintpilot.project.ProjectMemberRepository;
import com.sprintpilot.sprintpilot.project.ProjectRepository;
import com.sprintpilot.sprintpilot.project.ProjectRole;
import com.sprintpilot.sprintpilot.user.User;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import static org.springframework.http.HttpStatus.FORBIDDEN;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class ProjectAccessService {
    private final ProjectRepository projects;
    private final ProjectMemberRepository members;

    public ProjectAccessService(ProjectRepository projects, ProjectMemberRepository members) {
        this.projects = projects;
        this.members = members;
    }

    public Project getAccessible(Long projectId, User user) {
        Project project = projects.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Project not found"));
        if (!project.getCreatedBy().getId().equals(user.getId())
                && !members.existsByProjectIdAndUserId(projectId, user.getId())) {
            throw new ResponseStatusException(FORBIDDEN, "You are not a member of this project");
        }
        return project;
    }

    public Project getManageable(Long projectId, User user) {
        Project project = getAccessible(projectId, user);
        ProjectRole role = getRole(project, user);
        if (role != ProjectRole.PROJECT_MANAGER && role != ProjectRole.SCRUM_MASTER) {
            throw new ResponseStatusException(
                    FORBIDDEN,
                    "Only Project Managers and Scrum Masters can manage this project"
            );
        }
        return project;
    }

    public Project requireSprintCreator(Long projectId, User user) {
        Project project = getAccessible(projectId, user);
        ProjectRole role = getRole(project, user);
        if (role != ProjectRole.PROJECT_MANAGER && role != ProjectRole.SCRUM_MASTER) {
            throw new ResponseStatusException(
                    FORBIDDEN,
                    "Only Project Managers and Scrum Masters can create sprints"
            );
        }
        return project;
    }

    public void requireProjectCreatorAuthority(User user) {
        if (user.getSystemRole() != User.SystemRole.PROJECT_MANAGER) {
            throw new ResponseStatusException(FORBIDDEN, "Only Project Managers can create projects");
        }
    }

    public ProjectRole getRole(Project project, User user) {
        if (project.getCreatedBy().getId().equals(user.getId())) {
            return ProjectRole.PROJECT_MANAGER;
        }
        return members.findByProjectIdAndUserId(project.getId(), user.getId())
                .map(ProjectMember::getRole)
                .orElseThrow(() -> new ResponseStatusException(FORBIDDEN, "You are not a member of this project"));
    }

    public boolean isProjectManager(Project project, User user) {
        return getRole(project, user) == ProjectRole.PROJECT_MANAGER;
    }

    public boolean isProductOwner(Project project, User user) {
        return getRole(project, user) == ProjectRole.PRODUCT_OWNER;
    }

    public boolean canManageTasks(Project project, User user) {
        ProjectRole role = getRole(project, user);
        return role == ProjectRole.PROJECT_MANAGER || role == ProjectRole.SCRUM_MASTER;
    }

    public Project requireTaskManager(Long projectId, User user) {
        Project project = getAccessible(projectId, user);
        if (!canManageTasks(project, user)) {
            throw new ResponseStatusException(FORBIDDEN, "Only Project Managers and Scrum Masters can manage tasks");
        }
        return project;
    }

    public Project requireTaskViewer(Long projectId, User user) {
        return getAccessible(projectId, user);
    }

    public Project requireProjectDeleter(Long projectId, User user) {
        Project project = getAccessible(projectId, user);
        ProjectRole role = getRole(project, user);
        if (role != ProjectRole.PROJECT_MANAGER && role != ProjectRole.SCRUM_MASTER) {
            throw new ResponseStatusException(FORBIDDEN, "Only Project Managers and Scrum Masters can delete projects");
        }
        return project;
    }
}
