package com.sprintpilot.sprintpilot.sprint;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sprints")
public class SprintController {
    private final SprintService service;

    public SprintController(SprintService service) {
        this.service = service;
    }

    @GetMapping List<SprintDtos.SprintResponse> list() { return service.list(); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    SprintDtos.SprintResponse create(@Valid @RequestBody SprintDtos.SprintRequest request) {
        return service.create(request);
    }

    @GetMapping("/{id}/members")
    List<SprintDtos.MemberResponse> listMembers(@PathVariable Long id) { return service.listMembers(id); }

    @PostMapping("/{id}/members")
    @ResponseStatus(HttpStatus.CREATED)
    SprintDtos.MemberResponse addMember(@PathVariable Long id,
                                        @Valid @RequestBody SprintDtos.MemberRequest request) {
        return service.addMember(id, request);
    }

    @PutMapping("/{id}/members/{userId}")
    SprintDtos.MemberResponse updateMember(@PathVariable Long id, @PathVariable Long userId,
                                           @Valid @RequestBody SprintDtos.RoleRequest request) {
        return service.updateMember(id, userId, request);
    }

    @DeleteMapping("/{id}/members/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void removeMember(@PathVariable Long id, @PathVariable Long userId) { service.removeMember(id, userId); }
}
