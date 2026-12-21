package com.sprintpilot.sprintpilot.project;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {
    private final ProjectService service;

    public ProjectController(ProjectService service) {
        this.service = service;
    }

    @GetMapping List<ProjectDtos.ProjectResponse> list() { return service.list(); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    ProjectDtos.ProjectResponse create(@Valid @RequestBody ProjectDtos.ProjectRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    ProjectDtos.ProjectResponse update(@PathVariable Long id, @Valid @RequestBody ProjectDtos.ProjectRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable Long id) { service.delete(id); }

    @GetMapping("/{id}/members")
    List<ProjectDtos.MemberResponse> listMembers(@PathVariable Long id) { return service.listMembers(id); }

    @PostMapping("/{id}/members")
    @ResponseStatus(HttpStatus.CREATED)
    ProjectDtos.MemberResponse addMember(@PathVariable Long id,
                                         @Valid @RequestBody ProjectDtos.MemberRequest request) {
        return service.addMember(id, request);
    }

    @PutMapping("/{id}/members/{userId}")
    ProjectDtos.MemberResponse updateMember(@PathVariable Long id, @PathVariable Long userId,
                                            @Valid @RequestBody ProjectDtos.RoleRequest request) {
        return service.updateMember(id, userId, request);
    }

    @DeleteMapping("/{id}/members/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void removeMember(@PathVariable Long id, @PathVariable Long userId) { service.removeMember(id, userId); }
}
