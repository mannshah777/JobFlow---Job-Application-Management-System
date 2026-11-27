package com.jobflow.interview.entity;

import com.jobflow.application.entity.Application;
import com.jobflow.common.BaseEntity;
import com.jobflow.interview.enums.InterviewOutcome;
import com.jobflow.interview.enums.InterviewStatus;
import com.jobflow.interview.enums.InterviewType;
import com.jobflow.user.entity.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "interviews")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Interview extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", nullable = false)
    private Application application;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(name = "interview_type", nullable = false, length = 50)
    private InterviewType interviewType;

    @Column(name = "scheduled_at", nullable = false)
    private Instant scheduledAt;

    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    @Column(name = "location", length = 500)
    private String location;

    @Column(name = "meeting_url", length = 1000)
    private String meetingUrl;

    @Column(name = "interviewer_name")
    private String interviewerName;

    @Column(name = "interviewer_email")
    private String interviewerEmail;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    private InterviewStatus status = InterviewStatus.SCHEDULED;

    @Enumerated(EnumType.STRING)
    @Column(name = "outcome", length = 30)
    private InterviewOutcome outcome;

    @Column(name = "feedback", columnDefinition = "TEXT")
    private String feedback;
}
