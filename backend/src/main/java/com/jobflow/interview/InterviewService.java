package com.jobflow.interview;

import com.jobflow.activity.ActivityService;
import com.jobflow.activity.enums.ActivityEventType;
import com.jobflow.application.ApplicationService;
import com.jobflow.application.entity.Application;
import com.jobflow.exception.ResourceNotFoundException;
import com.jobflow.interview.dto.InterviewRequest;
import com.jobflow.interview.dto.InterviewResponse;
import com.jobflow.interview.entity.Interview;
import com.jobflow.interview.enums.InterviewStatus;
import com.jobflow.user.UserService;
import com.jobflow.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InterviewService {

    private final InterviewRepository interviewRepository;
    private final ApplicationService applicationService;
    private final UserService userService;
    private final ActivityService activityService;

    @Transactional
    public InterviewResponse scheduleInterview(UUID applicationId, UUID userId, InterviewRequest request) {
        Application application = applicationService.getApplicationOrThrow(applicationId, userId);
        User user = userService.getUserOrThrow(userId);

        Interview interview = Interview.builder()
                .application(application)
                .user(user)
                .interviewType(request.getInterviewType())
                .scheduledAt(request.getScheduledAt())
                .durationMinutes(request.getDurationMinutes())
                .location(request.getLocation())
                .meetingUrl(request.getMeetingUrl())
                .interviewerName(request.getInterviewerName())
                .interviewerEmail(request.getInterviewerEmail())
                .notes(request.getNotes())
                .status(request.getStatus() != null ? request.getStatus() : InterviewStatus.SCHEDULED)
                .outcome(request.getOutcome())
                .feedback(request.getFeedback())
                .build();

        Interview saved = interviewRepository.save(interview);

        activityService.logActivity(
                applicationId,
                userId,
                ActivityEventType.INTERVIEW_SCHEDULED,
                "Scheduled " + saved.getInterviewType() + " interview for " + application.getCompanyName(),
                null
        );

        return InterviewResponse.fromEntity(saved);
    }

    @Transactional
    public InterviewResponse updateInterview(UUID id, UUID userId, InterviewRequest request) {
        Interview interview = getInterviewOrThrow(id, userId);

        interview.setInterviewType(request.getInterviewType());
        interview.setScheduledAt(request.getScheduledAt());
        interview.setDurationMinutes(request.getDurationMinutes());
        interview.setLocation(request.getLocation());
        interview.setMeetingUrl(request.getMeetingUrl());
        interview.setInterviewerName(request.getInterviewerName());
        interview.setInterviewerEmail(request.getInterviewerEmail());
        interview.setNotes(request.getNotes());
        if (request.getStatus() != null) {
            interview.setStatus(request.getStatus());
        }
        interview.setOutcome(request.getOutcome());
        interview.setFeedback(request.getFeedback());

        Interview updated = interviewRepository.save(interview);

        activityService.logActivity(
                interview.getApplication().getId(),
                userId,
                ActivityEventType.INTERVIEW_UPDATED,
                "Updated " + updated.getInterviewType() + " interview details",
                null
        );

        return InterviewResponse.fromEntity(updated);
    }

    @Transactional
    public InterviewResponse cancelInterview(UUID id, UUID userId) {
        Interview interview = getInterviewOrThrow(id, userId);
        interview.setStatus(InterviewStatus.CANCELLED);
        Interview updated = interviewRepository.save(interview);

        activityService.logActivity(
                interview.getApplication().getId(),
                userId,
                ActivityEventType.INTERVIEW_CANCELLED,
                "Cancelled " + updated.getInterviewType() + " interview",
                null
        );

        return InterviewResponse.fromEntity(updated);
    }

    @Transactional
    public void deleteInterview(UUID id, UUID userId) {
        Interview interview = getInterviewOrThrow(id, userId);
        interviewRepository.delete(interview);
    }

    @Transactional(readOnly = true)
    public List<InterviewResponse> getInterviewsByApplication(UUID applicationId, UUID userId) {
        applicationService.getApplicationOrThrow(applicationId, userId);
        return interviewRepository.findByApplicationIdAndUserIdOrderByScheduledAtDesc(applicationId, userId)
                .stream()
                .map(InterviewResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<InterviewResponse> getAllUserInterviews(UUID userId) {
        return interviewRepository.findByUserIdOrderByScheduledAtAsc(userId)
                .stream()
                .map(InterviewResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<InterviewResponse> getUpcomingInterviews(UUID userId) {
        return interviewRepository.findUpcomingByUserId(userId, Instant.now())
                .stream()
                .map(InterviewResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Interview getInterviewOrThrow(UUID id, UUID userId) {
        return interviewRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview", "id", id));
    }
}
