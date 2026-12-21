package com.sprintpilot.sprintpilot.sprint;

import com.sprintpilot.sprintpilot.common.CurrentUserService;
import com.sprintpilot.sprintpilot.common.ProjectAccessService;
import com.sprintpilot.sprintpilot.project.Project;
import com.sprintpilot.sprintpilot.project.ProjectMemberRepository;
import com.sprintpilot.sprintpilot.user.User;
import com.sprintpilot.sprintpilot.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.CONFLICT;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
@Transactional
public class SprintService {
    private final SprintRepository sprints;
    private final SprintMemberRepository sprintMembers;
    private final ProjectMemberRepository projectMembers;
    private final UserRepository users;
    private final CurrentUserService currentUser;
    private final ProjectAccessService access;

    public SprintService(SprintRepository sprints, SprintMemberRepository sprintMembers,
                         ProjectMemberRepository projectMembers, UserRepository users,
                         CurrentUserService currentUser, ProjectAccessService access) {
        this.sprints = sprints;
        this.sprintMembers = sprintMembers;
        this.projectMembers = projectMembers;
        this.users = users;
        this.currentUser = currentUser;
        this.access = access;
    }

    @Transactional(readOnly = true)
    public List<SprintDtos.SprintResponse> list() {
        return sprints.findAccessibleByUserId(currentUser.get().getId()).stream()
                .map(SprintDtos.SprintResponse::from).toList();
    }

    public SprintDtos.SprintResponse create(SprintDtos.SprintRequest request) {
        if (request.endDate().isBefore(request.startDate())) {
            throw new ResponseStatusException(BAD_REQUEST, "Sprint end date cannot be before start date");
        }
        Project project = access.requireSprintCreator(request.projectId(), currentUser.get());
        Sprint sprint = new Sprint();
        sprint.setProject(project);
        sprint.setName(request.name().trim());
        sprint.setGoal(request.goal());
        sprint.setStartDate(request.startDate());
        sprint.setEndDate(request.endDate());
        return SprintDtos.SprintResponse.from(sprints.save(sprint));
    }

    @Transactional(readOnly = true)
    public List<SprintDtos.MemberResponse> listMembers(Long sprintId) {
        Sprint sprint = getAccessible(sprintId);
        access.getAccessible(sprint.getProject().getId(), currentUser.get());
        return sprintMembers.findBySprintId(sprintId).stream().map(SprintDtos.MemberResponse::from).toList();
    }

    public SprintDtos.MemberResponse addMember(Long sprintId, SprintDtos.MemberRequest request) {
        Sprint sprint = getManageable(sprintId);
        requireProjectMember(sprint, request.userId());
        if (sprintMembers.existsBySprintIdAndUserId(sprintId, request.userId())) {
            throw new ResponseStatusException(CONFLICT, "User is already a sprint member");
        }
        User user = users.findById(request.userId())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "User not found"));
        SprintMember member = new SprintMember();
        member.setSprint(sprint);
        member.setUser(user);
        member.setRole(request.role());
        return SprintDtos.MemberResponse.from(sprintMembers.save(member));
    }

    public SprintDtos.MemberResponse updateMember(Long sprintId, Long userId, SprintDtos.RoleRequest request) {
        getManageable(sprintId);
        SprintMember member = sprintMembers.findBySprintId(sprintId).stream()
                .filter(candidate -> candidate.getUser().getId().equals(userId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Sprint member not found"));
        member.setRole(request.role());
        return SprintDtos.MemberResponse.from(member);
    }

    public void removeMember(Long sprintId, Long userId) {
        getManageable(sprintId);
        if (!sprintMembers.existsBySprintIdAndUserId(sprintId, userId)) {
            throw new ResponseStatusException(NOT_FOUND, "Sprint member not found");
        }
        sprintMembers.deleteBySprintIdAndUserId(sprintId, userId);
    }

    private Sprint getAccessible(Long sprintId) {
        Sprint sprint = sprints.findById(sprintId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Sprint not found"));
        access.getAccessible(sprint.getProject().getId(), currentUser.get());
        return sprint;
    }

    private Sprint getManageable(Long sprintId) {
        Sprint sprint = sprints.findById(sprintId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Sprint not found"));
        access.getManageable(sprint.getProject().getId(), currentUser.get());
        return sprint;
    }

    private void requireProjectMember(Sprint sprint, Long userId) {
        Long projectId = sprint.getProject().getId();
        if (!sprint.getProject().getCreatedBy().getId().equals(userId)
                && !projectMembers.existsByProjectIdAndUserId(projectId, userId)) {
            throw new ResponseStatusException(BAD_REQUEST, "Sprint member must belong to the project");
        }
    }
}
