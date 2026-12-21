package com.sprintpilot.sprintpilot.project;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProjectMemberRepository extends JpaRepository<ProjectMember, Long> {
    Optional<ProjectMember> findByProjectIdAndUserId(Long projectId, Long userId);
    List<ProjectMember> findByUserIdOrderByJoinedAtDesc(Long userId);
    List<ProjectMember> findByProjectIdOrderByJoinedAt(Long projectId);
    boolean existsByProjectIdAndUserId(Long projectId, Long userId);
    boolean existsByUserId(Long userId);
}
