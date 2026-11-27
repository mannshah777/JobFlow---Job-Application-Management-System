package com.jobflow.reminder.dto;

import com.jobflow.reminder.entity.Reminder;
import com.jobflow.reminder.enums.ReminderStatus;
import com.jobflow.reminder.enums.ReminderType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReminderResponse {
    private UUID id;
    private UUID applicationId;
    private String companyName;
    private UUID interviewId;
    private ReminderType reminderType;
    private String title;
    private String message;
    private Instant dueAt;
    private ReminderStatus status;
    private Integer retryCount;
    private Instant createdAt;
    private Instant updatedAt;

    public static ReminderResponse fromEntity(Reminder entity) {
        if (entity == null) return null;
        return ReminderResponse.builder()
                .id(entity.getId())
                .applicationId(entity.getApplication() != null ? entity.getApplication().getId() : null)
                .companyName(entity.getApplication() != null ? entity.getApplication().getCompanyName() : null)
                .interviewId(entity.getInterview() != null ? entity.getInterview().getId() : null)
                .reminderType(entity.getReminderType())
                .title(entity.getTitle())
                .message(entity.getMessage())
                .dueAt(entity.getDueAt())
                .status(entity.getStatus())
                .retryCount(entity.getRetryCount())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
