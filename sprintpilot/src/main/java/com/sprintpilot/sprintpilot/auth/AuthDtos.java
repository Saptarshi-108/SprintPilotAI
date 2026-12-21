package com.sprintpilot.sprintpilot.auth;

import com.sprintpilot.sprintpilot.user.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() {}

    public record RegisterRequest(@NotBlank @Size(max = 120) String name,
                                  @NotBlank @Email String email,
                                  @NotBlank @Size(min = 8, max = 100) String password) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}
    public record AuthResponse(String token, UserSummary user) {}
    public record UserSummary(Long id, String name, String email, User.SystemRole systemRole,
                              com.sprintpilot.sprintpilot.project.ProjectRole jobRole,
                              Long allocatedProjectId) {
        public static UserSummary from(User user) {
            return new UserSummary(user.getId(), user.getName(), user.getEmail(),
                    user.getSystemRole(), user.getJobRole(), null);
        }
        public static UserSummary from(User user, Long allocatedProjectId) {
            return new UserSummary(user.getId(), user.getName(), user.getEmail(),
                    user.getSystemRole(), user.getJobRole(), allocatedProjectId);
        }
    }
}
