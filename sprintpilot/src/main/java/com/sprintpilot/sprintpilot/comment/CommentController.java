package com.sprintpilot.sprintpilot.comment;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks/{taskId}/comments")
public class CommentController {
    private final CommentService service;

    public CommentController(CommentService service) {
        this.service = service;
    }

    @GetMapping
    List<CommentDtos.CommentResponse> list(@PathVariable Long taskId) { return service.list(taskId); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    CommentDtos.CommentResponse create(@PathVariable Long taskId,
                                       @Valid @RequestBody CommentDtos.CommentRequest request) {
        return service.create(taskId, request);
    }
}
