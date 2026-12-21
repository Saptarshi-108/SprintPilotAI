package com.sprintpilot.sprintpilot.user;

import jakarta.persistence.*;
import com.sprintpilot.sprintpilot.project.ProjectRole;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User {
    public enum SystemRole { PROJECT_MANAGER, EMPLOYEE }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(name = "system_role", nullable = false, length = 20)
    private SystemRole systemRole = SystemRole.EMPLOYEE;

    @Enumerated(EnumType.STRING)
    @Column(name = "job_role", nullable = false, length = 40)
    private ProjectRole jobRole = ProjectRole.BACKEND_DEVELOPER;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public User(String name, String email, String password) {
        this.name = name;
        this.email = email;
        this.password = password;
    }

    @PrePersist
    @PreUpdate
    private void synchronizeManagerRole() {
        if (systemRole == SystemRole.PROJECT_MANAGER) {
            jobRole = ProjectRole.PROJECT_MANAGER;
        }
    }
}
