package com.sprintpilot.sprintpilot.task;

import com.sprintpilot.sprintpilot.auth.AuthDtos;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalDateTime;

public final class TaskDtos {
    private TaskDtos() {}

    public record TaskRequest(@NotNull Long projectId, Long sprintId, Long assigneeId,
                              @NotBlank String title, String description,
                              @NotNull Task.Status status, @NotNull Task.Priority priority, LocalDate dueDate) {}
    public record StatusRequest(@NotNull Task.Status status) {}
    public record SprintRequest(Long sprintId) {}
    public record TaskResponse(Long id, Long projectId, Long sprintId, Long assigneeId, String title,
                               String description, Task.Status status, Task.Priority priority, LocalDate dueDate,
                               LocalDateTime createdAt, AuthDtos.UserSummary assignee) {
        public static TaskResponse from(Task task) {
            return new TaskResponse(task.getId(), task.getProject().getId(),
                    task.getSprint() == null ? null : task.getSprint().getId(),
                    task.getAssignee() == null ? null : task.getAssignee().getId(),
                    task.getTitle(), task.getDescription(), task.getStatus(), task.getPriority(),
                    task.getDueDate(), task.getCreatedAt(),
                    task.getAssignee() == null ? null : AuthDtos.UserSummary.from(task.getAssignee()));
        }
    }
}
