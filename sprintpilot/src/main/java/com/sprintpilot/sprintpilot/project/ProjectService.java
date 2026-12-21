package com.sprintpilot.sprintpilot.project;

import com.sprintpilot.sprintpilot.common.CurrentUserService;
import com.sprintpilot.sprintpilot.common.ProjectAccessService;
import com.sprintpilot.sprintpilot.user.User;
import com.sprintpilot.sprintpilot.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.springframework.http.HttpStatus.CONFLICT;
import static org.springframework.http.HttpStatus.FORBIDDEN;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
@Transactional
public class ProjectService {
    private final ProjectRepository projects;
    private final ProjectMemberRepository members;
    private final UserRepository users;
    private final CurrentUserService currentUser;
    private final ProjectAccessService access;

    public ProjectService(ProjectRepository projects, ProjectMemberRepository members, UserRepository users,
                          CurrentUserService currentUser, ProjectAccessService access) {
        this.projects = projects;
        this.members = members;
        this.users = users;
        this.currentUser = currentUser;
        this.access = access;
    }

    @Transactional(readOnly = true)
    public List<ProjectDtos.ProjectResponse> list() {
        User user = currentUser.get();
        return projects.findAccessibleByUserId(user.getId()).stream()
                .map(project -> ProjectDtos.ProjectResponse.from(project, access.getRole(project, user))).toList();
    }

    public ProjectDtos.ProjectResponse create(ProjectDtos.ProjectRequest request) {
        User creator = currentUser.get();
        access.requireProjectCreatorAuthority(creator);
        Project project = new Project();
        project.setName(request.name().trim());
        project.setDescription(request.description());
        project.setStatus(request.status());
        project.setCreatedBy(creator);
        Project saved = projects.save(project);

        ProjectMember member = new ProjectMember();
        member.setProject(saved);
        member.setUser(creator);
        member.setRole(ProjectRole.PROJECT_MANAGER);
        members.save(member);
        return ProjectDtos.ProjectResponse.from(saved, ProjectRole.PROJECT_MANAGER);
    }

    public ProjectDtos.ProjectResponse update(Long projectId, ProjectDtos.ProjectRequest request) {
        Project project = access.getManageable(projectId, currentUser.get());
        project.setName(request.name().trim());
        project.setDescription(request.description());
        project.setStatus(request.status());
        return ProjectDtos.ProjectResponse.from(project, access.getRole(project, currentUser.get()));
    }

    public void delete(Long projectId) {
        projects.delete(access.requireProjectDeleter(projectId, currentUser.get()));
    }

    @Transactional(readOnly = true)
    public List<ProjectDtos.MemberResponse> listMembers(Long projectId) {
        access.getAccessible(projectId, currentUser.get());
        return members.findByProjectIdOrderByJoinedAt(projectId).stream()
                .map(ProjectDtos.MemberResponse::from).toList();
    }

    public ProjectDtos.MemberResponse addMember(Long projectId, ProjectDtos.MemberRequest request) {
        Project project = access.getManageable(projectId, currentUser.get());
        if (members.existsByProjectIdAndUserId(projectId, request.userId())) {
            throw new ResponseStatusException(CONFLICT, "User is already a project member");
        }
        if (members.existsByUserId(request.userId())) {
            throw new ResponseStatusException(CONFLICT, "Employee is already allocated to another project");
        }
        User user = users.findById(request.userId())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "User not found"));
        ProjectRole fixedRole = user.getSystemRole() == User.SystemRole.PROJECT_MANAGER
                ? ProjectRole.PROJECT_MANAGER
                : user.getJobRole();
        validateRoleAssignment(user, fixedRole);
        ProjectMember member = new ProjectMember();
        member.setProject(project);
        member.setUser(user);
        member.setRole(fixedRole);
        return ProjectDtos.MemberResponse.from(members.save(member));
    }

    public ProjectDtos.MemberResponse updateMember(Long projectId, Long userId, ProjectDtos.RoleRequest request) {
        throw new ResponseStatusException(FORBIDDEN, "Project roles are fixed and cannot be changed");
    }

    public void removeMember(Long projectId, Long userId) {
        Project project = access.getManageable(projectId, currentUser.get());
        if (project.getCreatedBy().getId().equals(userId)) {
            throw new ResponseStatusException(CONFLICT, "The project creator cannot be removed");
        }
        ProjectMember member = members.findByProjectIdAndUserId(projectId, userId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Project member not found"));
        members.delete(member);
    }

    private void validateRoleAssignment(User target, ProjectRole role) {
        if (role == ProjectRole.PROJECT_MANAGER
                && target.getSystemRole() != User.SystemRole.PROJECT_MANAGER) {
            throw new ResponseStatusException(FORBIDDEN,
                    "Only a user with global Project Manager authority can receive the Project Manager role");
        }
    }
}
