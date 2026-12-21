package com.sprintpilot.sprintpilot.sprint;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface SprintRepository extends JpaRepository<Sprint, Long> {
    @Query("select s from Sprint s where s.project.createdBy.id = :userId or exists " +
           "(select m from ProjectMember m where m.project = s.project and m.user.id = :userId) order by s.startDate desc")
    List<Sprint> findAccessibleByUserId(Long userId);
}
