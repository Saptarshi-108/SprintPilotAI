package com.sprintpilot.sprintpilot.sprint;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SprintMemberRepository extends JpaRepository<SprintMember, Long> {
    List<SprintMember> findBySprintId(Long sprintId);
    boolean existsBySprintIdAndUserId(Long sprintId, Long userId);
    void deleteBySprintIdAndUserId(Long sprintId, Long userId);
}
