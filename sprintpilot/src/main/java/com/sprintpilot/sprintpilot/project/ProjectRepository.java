package com.sprintpilot.sprintpilot.project;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    @Query("select distinct p from Project p left join ProjectMember m on m.project = p " +
           "where p.createdBy.id = :userId or m.user.id = :userId order by p.createdAt desc")
    List<Project> findAccessibleByUserId(Long userId);
}
