package com.sprintpilot.sprintpilot.comment;

import com.sprintpilot.sprintpilot.common.CurrentUserService;
import com.sprintpilot.sprintpilot.common.ProjectAccessService;
import com.sprintpilot.sprintpilot.task.Task;
import com.sprintpilot.sprintpilot.task.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
@Transactional
public class CommentService {
    private final CommentRepository comments;
    private final TaskRepository tasks;
    private final CurrentUserService currentUser;
    private final ProjectAccessService access;

    public CommentService(CommentRepository comments, TaskRepository tasks, CurrentUserService currentUser,
                          ProjectAccessService access) {
        this.comments = comments;
        this.tasks = tasks;
        this.currentUser = currentUser;
        this.access = access;
    }

    @Transactional(readOnly = true)
    public List<CommentDtos.CommentResponse> list(Long taskId) {
        getAccessibleTask(taskId);
        return comments.findByTaskIdOrderByCreatedAtAsc(taskId).stream()
                .map(CommentDtos.CommentResponse::from).toList();
    }

    public CommentDtos.CommentResponse create(Long taskId, CommentDtos.CommentRequest request) {
        Task task = getAccessibleTask(taskId);
        Comment comment = new Comment();
        comment.setTask(task);
        comment.setUser(currentUser.get());
        comment.setText(request.comment().trim());
        return CommentDtos.CommentResponse.from(comments.save(comment));
    }

    private Task getAccessibleTask(Long taskId) {
        Task task = tasks.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Task not found"));
        var user = currentUser.get();
        access.getAccessible(task.getProject().getId(), user);
        if (!access.canManageTasks(task.getProject(), user)
                && (task.getAssignee() == null || !task.getAssignee().getId().equals(user.getId()))) {
            throw new ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN,
                    "You can only discuss your assigned tasks");
        }
        return task;
    }
}
