package com.sprintpilot.sprintpilot.project;

import com.sprintpilot.sprintpilot.auth.AuthDtos;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public final class ProjectDtos {
    private ProjectDtos() {}

    public record ProjectRequest(@NotBlank String name, String description, @NotNull Project.Status status) {}
    public record MemberRequest(@NotNull Long userId, ProjectRole role) {}
    public record RoleRequest(@NotNull ProjectRole role) {}
    public record ProjectResponse(Long id, String name, String description, Project.Status status,
                                  Long createdById, LocalDateTime createdAt, ProjectRole currentUserRole) {
        public static ProjectResponse from(Project project) {
            return new ProjectResponse(project.getId(), project.getName(), project.getDescription(),
                    project.getStatus(), project.getCreatedBy().getId(), project.getCreatedAt(), null);
        }
        public static ProjectResponse from(Project project, ProjectRole currentUserRole) {
            return new ProjectResponse(project.getId(), project.getName(), project.getDescription(),
                    project.getStatus(), project.getCreatedBy().getId(), project.getCreatedAt(), currentUserRole);
        }
    }
    public record MemberResponse(Long id, Long projectId, Long userId, AuthDtos.UserSummary user,
                                 ProjectRole role, LocalDateTime joinedAt) {
        public static MemberResponse from(ProjectMember member) {
            return new MemberResponse(member.getId(), member.getProject().getId(), member.getUser().getId(),
                    AuthDtos.UserSummary.from(member.getUser()), member.getRole(), member.getJoinedAt());
        }
    }
}
