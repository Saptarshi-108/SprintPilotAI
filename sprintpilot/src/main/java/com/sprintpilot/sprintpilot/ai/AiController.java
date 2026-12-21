package com.sprintpilot.sprintpilot.ai;

import com.sprintpilot.sprintpilot.common.CurrentUserService;
import com.sprintpilot.sprintpilot.common.ProjectAccessService;
import com.sprintpilot.sprintpilot.project.Project;
import com.sprintpilot.sprintpilot.project.ProjectRepository;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.FORBIDDEN;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@RestController
@RequestMapping("/api/ai")
public class AiController {
    private final AiService service;
    private final ProjectRepository projects;
    private final CurrentUserService currentUser;
    private final ProjectAccessService access;

    public AiController(AiService service, ProjectRepository projects,
                        CurrentUserService currentUser, ProjectAccessService access) {
        this.service = service;
        this.projects = projects;
        this.currentUser = currentUser;
        this.access = access;
    }

    @PostMapping("/task-breakdown")
    AiDtos.TaskBreakdown taskBreakdown(@Valid @RequestBody AiDtos.TaskBreakdownRequest request) {
        return service.taskBreakdown(request);
    }

    @PostMapping("/project-breakdown")
    AiDtos.ProjectBreakdown projectBreakdown(@Valid @RequestBody AiDtos.ProjectBreakdownRequest request) {
        if (request.description().trim().isBlank()) {
            throw new ResponseStatusException(BAD_REQUEST, "Project description is required for AI breakdown");
        }
        return breakdownForRequest(request);
    }

    @PostMapping("/projects/{projectId}/breakdown")
    AiDtos.ProjectBreakdown breakdownByProject(@PathVariable Long projectId) {
        Project project = projects.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Project not found"));
        if (project.getDescription() == null || project.getDescription().trim().isBlank()) {
            throw new ResponseStatusException(BAD_REQUEST, "Project description is required for AI breakdown");
        }
        if (!access.isProjectManager(project, currentUser.get())) {
            throw new ResponseStatusException(FORBIDDEN, "Only Project Managers can generate project AI breakdowns");
        }
        return breakdownForRequest(new AiDtos.ProjectBreakdownRequest(project.getName(), project.getDescription()));
    }

    private AiDtos.ProjectBreakdown breakdownForRequest(AiDtos.ProjectBreakdownRequest request) {
        AiDtos.ProjectBreakdown response = service.projectBreakdown(request);
        var validated = service.validateSuggestedTasks(response.tasks());
        service.requireValidSuggestions(validated);
        return new AiDtos.ProjectBreakdown(validated, response.source());
    }
}
