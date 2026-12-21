package com.sprintpilot.sprintpilot.user;

import com.sprintpilot.sprintpilot.auth.AuthDtos;
import com.sprintpilot.sprintpilot.project.ProjectMemberRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserRepository users;
    private final ProfileService profileService;
    private final ProjectMemberRepository projectMembers;

    public UserController(UserRepository users, ProfileService profileService,
                          ProjectMemberRepository projectMembers) {
        this.users = users;
        this.profileService = profileService;
        this.projectMembers = projectMembers;
    }

    @GetMapping
    List<AuthDtos.UserSummary> list() {
        return users.findAll().stream()
                .map(user -> AuthDtos.UserSummary.from(
                        user,
                        projectMembers.findByUserIdOrderByJoinedAtDesc(user.getId()).stream()
                                .findFirst()
                                .map(member -> member.getProject().getId())
                                .orElse(null)
                ))
                .toList();
    }

    @GetMapping("/profile-summary")
    ProfileService.ProfileSummary profileSummary() {
        return profileService.getSummary();
    }
}
