package com.sprintpilot.sprintpilot.task;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    @Query("select t from Task t where t.project.createdBy.id = :userId or exists " +
           "(select m from ProjectMember m where m.project = t.project and m.user.id = :userId) order by t.createdAt desc")
    List<Task> findAccessibleByUserId(Long userId);

    long countByAssigneeId(Long assigneeId);

    long countByAssigneeIdAndStatus(Long assigneeId, Task.Status status);

    @Query("""
            select count(t) > 0 from Task t
            where t.project.id = :projectId
              and lower(t.title) = lower(:title)
              and coalesce(t.description, '') = coalesce(:description, '')
              and t.priority = :priority
              and t.status = :status
              and t.assignee is null
              and t.sprint is null
            """)
    boolean existsApprovedDraftDuplicate(Long projectId, String title, String description,
                                         Task.Priority priority, Task.Status status);
}
