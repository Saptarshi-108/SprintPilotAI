package com.sprintpilot.sprintpilot.comment;

import com.sprintpilot.sprintpilot.auth.AuthDtos;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDateTime;

public final class CommentDtos {
    private CommentDtos() {}
    public record CommentRequest(@NotBlank String comment) {}
    public record CommentResponse(Long id, Long taskId, Long userId, String comment,
                                  LocalDateTime createdAt, AuthDtos.UserSummary user) {
        public static CommentResponse from(Comment comment) {
            return new CommentResponse(comment.getId(), comment.getTask().getId(), comment.getUser().getId(),
                    comment.getText(), comment.getCreatedAt(), AuthDtos.UserSummary.from(comment.getUser()));
        }
    }
}
