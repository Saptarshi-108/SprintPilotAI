package com.sprintpilot.sprintpilot.sprint;

import com.sprintpilot.sprintpilot.auth.AuthDtos;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public final class SprintDtos {
    private SprintDtos() {}

    public record SprintRequest(@NotNull Long projectId, @NotBlank String name, String goal,
                                @NotNull LocalDate startDate, @NotNull LocalDate endDate) {}
    public record MemberRequest(@NotNull Long userId, @NotNull SprintRole role) {}
    public record RoleRequest(@NotNull SprintRole role) {}
    public record SprintResponse(Long id, Long projectId, String name, String goal,
                                 LocalDate startDate, LocalDate endDate) {
        public static SprintResponse from(Sprint sprint) {
            return new SprintResponse(sprint.getId(), sprint.getProject().getId(), sprint.getName(),
                    sprint.getGoal(), sprint.getStartDate(), sprint.getEndDate());
        }
    }
    public record MemberResponse(Long id, Long sprintId, Long userId, AuthDtos.UserSummary user, SprintRole role) {
        public static MemberResponse from(SprintMember member) {
            return new MemberResponse(member.getId(), member.getSprint().getId(), member.getUser().getId(),
                    AuthDtos.UserSummary.from(member.getUser()), member.getRole());
        }
    }
}
