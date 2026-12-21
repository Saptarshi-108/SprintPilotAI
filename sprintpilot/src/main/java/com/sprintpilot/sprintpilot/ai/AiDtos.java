package com.sprintpilot.sprintpilot.ai;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public final class AiDtos {
    private AiDtos() {}

    public record TaskBreakdownRequest(@NotBlank String title) {}
    public record ProjectBreakdownRequest(@NotBlank String name, @NotBlank String description) {}
    public record TaskBreakdown(String description, List<String> subtasks,
                                @JsonProperty("acceptanceCriteria") List<String> acceptanceCriteria,
                                String complexity,
                                @JsonProperty("taskItems") List<TaskItem> taskItems,
                                @JsonProperty("totalEstimatedTime") String totalEstimatedTime,
                                @JsonProperty("estimatedCompletionDate") String estimatedCompletionDate) {}
    public record TaskItem(String task, String complexity,
                           @JsonProperty("estimatedTime") String estimatedTime,
                           @JsonProperty("acceptanceCriteria") String acceptanceCriteria) {}
    public record SuggestedTask(String title, String description, String priority,
                                @JsonProperty("acceptanceCriteria") List<String> acceptanceCriteria,
                                @JsonProperty("subtasks") List<String> subtasks,
                                String complexity) {}
    public record ProjectBreakdown(List<SuggestedTask> tasks, String source) {}

    public record ApprovedTaskDraft(
            @NotBlank String title,
            @NotBlank String description,
            @NotBlank String priority,
            @NotBlank String complexity,
            @NotNull @NotEmpty List<String> acceptanceCriteria,
            @NotNull @NotEmpty List<String> subtasks
    ) {}

    public record SaveApprovedTasksRequest(
            @NotNull @NotEmpty List<@NotNull ApprovedTaskDraft> tasks,
            String requestId
    ) {}

    public record SaveApprovedTasksResponse(int createdCount, int skippedAsDuplicateCount) {}
}
