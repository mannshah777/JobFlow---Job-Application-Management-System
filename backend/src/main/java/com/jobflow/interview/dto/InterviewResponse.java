package com.jobflow.interview.dto;

import com.jobflow.interview.entity.Interview;
import com.jobflow.interview.enums.InterviewOutcome;
import com.jobflow.interview.enums.InterviewStatus;
import com.jobflow.interview.enums.InterviewType;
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
public class InterviewResponse {
    private UUID id;
    private UUID applicationId;
    private String companyName;
    private String jobTitle;
    private InterviewType interviewType;
    private Instant scheduledAt;
    private Integer durationMinutes;
    private String location;
    private String meetingUrl;
    private String interviewerName;
    private String interviewerEmail;
    private String notes;
    private InterviewStatus status;
    private InterviewOutcome outcome;
    private String feedback;
    private Instant createdAt;
    private Instant updatedAt;

    public static InterviewResponse fromEntity(Interview entity) {
        if (entity == null) return null;
        return InterviewResponse.builder()
                .id(entity.getId())
                .applicationId(entity.getApplication().getId())
                .companyName(entity.getApplication().getCompanyName())
                .jobTitle(entity.getApplication().getJobTitle())
                .interviewType(entity.getInterviewType())
                .scheduledAt(entity.getScheduledAt())
                .durationMinutes(entity.getDurationMinutes())
                .location(entity.getLocation())
                .meetingUrl(entity.getMeetingUrl())
                .interviewerName(entity.getInterviewerName())
                .interviewerEmail(entity.getInterviewerEmail())
                .notes(entity.getNotes())
                .status(entity.getStatus())
                .outcome(entity.getOutcome())
                .feedback(entity.getFeedback())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
