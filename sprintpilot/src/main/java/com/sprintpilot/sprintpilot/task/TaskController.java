package com.sprintpilot.sprintpilot.task;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {
    private final TaskService service;

    public TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping List<TaskDtos.TaskResponse> list() { return service.list(); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    TaskDtos.TaskResponse create(@Valid @RequestBody TaskDtos.TaskRequest request) { return service.create(request); }

    @PutMapping("/{id}")
    TaskDtos.TaskResponse update(@PathVariable Long id, @Valid @RequestBody TaskDtos.TaskRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable Long id) { service.delete(id); }

    @PatchMapping("/{id}/status")
    TaskDtos.TaskResponse updateStatus(@PathVariable Long id, @Valid @RequestBody TaskDtos.StatusRequest request) {
        return service.updateStatus(id, request);
    }

    @PatchMapping("/{id}/complete")
    TaskDtos.TaskResponse complete(@PathVariable Long id) {
        return service.updateStatus(id, new TaskDtos.StatusRequest(Task.Status.DONE));
    }

    @PatchMapping("/{id}/sprint")
    TaskDtos.TaskResponse updateSprint(@PathVariable Long id, @Valid @RequestBody TaskDtos.SprintRequest request) {
        return service.updateSprint(id, request);
    }
}
