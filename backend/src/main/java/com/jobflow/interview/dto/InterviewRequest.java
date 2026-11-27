package com.jobflow.interview.dto;

import com.jobflow.interview.enums.InterviewOutcome;
import com.jobflow.interview.enums.InterviewStatus;
import com.jobflow.interview.enums.InterviewType;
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
public class InterviewRequest {

    @NotNull(message = "Interview type is required")
    private InterviewType interviewType;

    @NotNull(message = "Scheduled datetime is required")
    private Instant scheduledAt;

    private Integer durationMinutes;

    @Size(max = 500, message = "Location must not exceed 500 characters")
    private String location;

    @Size(max = 1000, message = "Meeting URL must not exceed 1000 characters")
    private String meetingUrl;

    @Size(max = 255, message = "Interviewer name must not exceed 255 characters")
    private String interviewerName;

    @Size(max = 255, message = "Interviewer email must not exceed 255 characters")
    private String interviewerEmail;

    private String notes;

    @Builder.Default
    private InterviewStatus status = InterviewStatus.SCHEDULED;

    private InterviewOutcome outcome;
    private String feedback;
}
