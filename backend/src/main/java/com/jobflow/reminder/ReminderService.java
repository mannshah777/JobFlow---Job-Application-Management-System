package com.jobflow.reminder;

import com.jobflow.activity.ActivityService;
import com.jobflow.activity.enums.ActivityEventType;
import com.jobflow.application.ApplicationService;
import com.jobflow.application.entity.Application;
import com.jobflow.exception.ResourceNotFoundException;
import com.jobflow.interview.InterviewService;
import com.jobflow.interview.entity.Interview;
import com.jobflow.reminder.dto.ReminderRequest;
import com.jobflow.reminder.dto.ReminderResponse;
import com.jobflow.reminder.entity.Reminder;
import com.jobflow.reminder.enums.ReminderStatus;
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
public class ReminderService {

    private final ReminderRepository reminderRepository;
    private final ApplicationService applicationService;
    private final InterviewService interviewService;
    private final UserService userService;
    private final ActivityService activityService;

    @Transactional
    public ReminderResponse createReminder(UUID userId, ReminderRequest request) {
        User user = userService.getUserOrThrow(userId);

        Application application = null;
        if (request.getApplicationId() != null) {
            application = applicationService.getApplicationOrThrow(request.getApplicationId(), userId);
        }

        Interview interview = null;
        if (request.getInterviewId() != null) {
            interview = interviewService.getInterviewOrThrow(request.getInterviewId(), userId);
        }

        Reminder reminder = Reminder.builder()
                .user(user)
                .application(application)
                .interview(interview)
                .reminderType(request.getReminderType())
                .title(request.getTitle().trim())
                .message(request.getMessage())
                .dueAt(request.getDueAt())
                .status(ReminderStatus.PENDING)
                .build();

        Reminder saved = reminderRepository.save(reminder);

        if (application != null) {
            activityService.logActivity(
                    application.getId(),
                    userId,
                    ActivityEventType.REMINDER_CREATED,
                    "Reminder created: " + saved.getTitle(),
                    null
            );
        }

        return ReminderResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<ReminderResponse> getUserReminders(UUID userId, ReminderStatus status) {
        List<Reminder> list = status != null
                ? reminderRepository.findByUserIdAndStatusOrderByDueAtAsc(userId, status)
                : reminderRepository.findByUserIdOrderByDueAtAsc(userId);

        return list.stream()
                .map(ReminderResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public ReminderResponse updateReminder(UUID id, UUID userId, ReminderRequest request) {
        Reminder reminder = getReminderOrThrow(id, userId);

        reminder.setReminderType(request.getReminderType());
        reminder.setTitle(request.getTitle().trim());
        reminder.setMessage(request.getMessage());
        reminder.setDueAt(request.getDueAt());

        Reminder updated = reminderRepository.save(reminder);
        return ReminderResponse.fromEntity(updated);
    }

    @Transactional
    public ReminderResponse markCompleted(UUID id, UUID userId) {
        Reminder reminder = getReminderOrThrow(id, userId);
        reminder.setStatus(ReminderStatus.COMPLETED);
        Reminder updated = reminderRepository.save(reminder);

        if (reminder.getApplication() != null) {
            activityService.logActivity(
                    reminder.getApplication().getId(),
                    userId,
                    ActivityEventType.REMINDER_COMPLETED,
                    "Completed reminder: " + reminder.getTitle(),
                    null
            );
        }

        return ReminderResponse.fromEntity(updated);
    }

    @Transactional
    public ReminderResponse cancelReminder(UUID id, UUID userId) {
        Reminder reminder = getReminderOrThrow(id, userId);
        reminder.setStatus(ReminderStatus.CANCELLED);
        Reminder updated = reminderRepository.save(reminder);
        return ReminderResponse.fromEntity(updated);
    }

    @Transactional
    public ReminderResponse rescheduleReminder(UUID id, UUID userId, Instant newDueAt) {
        Reminder reminder = getReminderOrThrow(id, userId);
        reminder.setDueAt(newDueAt);
        reminder.setStatus(ReminderStatus.PENDING);
        reminder.setRetryCount(0);
        Reminder updated = reminderRepository.save(reminder);
        return ReminderResponse.fromEntity(updated);
    }

    @Transactional
    public void deleteReminder(UUID id, UUID userId) {
        Reminder reminder = getReminderOrThrow(id, userId);
        reminderRepository.delete(reminder);
    }

    @Transactional(readOnly = true)
    public Reminder getReminderOrThrow(UUID id, UUID userId) {
        return reminderRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Reminder", "id", id));
    }
}
