package com.sprintpilot.sprintpilot.task;

import com.sprintpilot.sprintpilot.ai.AiDtos;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/projects/{projectId}/ai-tasks")
public class ProjectAiTaskController {
    private final TaskService taskService;

    public ProjectAiTaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping("/approve")
    AiDtos.SaveApprovedTasksResponse saveApprovedTasks(
            @PathVariable Long projectId,
            @Valid @RequestBody AiDtos.SaveApprovedTasksRequest request
    ) {
        return taskService.saveApprovedAiTasks(projectId, request);
    }
}
