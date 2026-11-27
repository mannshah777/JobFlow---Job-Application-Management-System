package com.jobflow.reminder.dto;

import com.jobflow.reminder.enums.ReminderType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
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
public class ReminderRequest {

    private UUID applicationId;
    private UUID interviewId;

    @NotNull(message = "Reminder type is required")
    private ReminderType reminderType;

    @NotBlank(message = "Title is required")
    @Size(max = 255, message = "Title must not exceed 255 characters")
    private String title;

    private String message;

    @NotNull(message = "Due datetime is required")
    private Instant dueAt;
}
