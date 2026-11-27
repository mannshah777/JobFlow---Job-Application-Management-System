package com.jobflow.reminder;

import com.jobflow.notification.NotificationService;
import com.jobflow.notification.enums.NotificationType;
import com.jobflow.reminder.entity.Reminder;
import com.jobflow.reminder.enums.ReminderStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class ReminderProcessor {

    private final ReminderRepository reminderRepository;
    private final NotificationService notificationService;

    @Scheduled(fixedDelay = 60000, initialDelay = 15000)
    @Transactional
    public void processDueReminders() {
        Instant now = Instant.now();
        List<Reminder> dueReminders = reminderRepository.claimDueRemindersForProcessing(now, 50);

        if (dueReminders.isEmpty()) {
            return;
        }

        log.info("Processing {} claimed due reminders", dueReminders.size());

        for (Reminder reminder : dueReminders) {
            try {
                processSingleReminder(reminder);
            } catch (Exception ex) {
                handleReminderFailure(reminder, ex);
            }
        }
    }

    private void processSingleReminder(Reminder reminder) {
        reminder.setStatus(ReminderStatus.PROCESSING);
        reminderRepository.saveAndFlush(reminder);

        // Generate in-app notification
        String notificationTitle = "[" + reminder.getReminderType() + "] " + reminder.getTitle();
        String notificationMessage = reminder.getMessage() != null && !reminder.getMessage().isEmpty()
                ? reminder.getMessage()
                : "You have a reminder due: " + reminder.getTitle();

        notificationService.createNotification(
                reminder.getUser().getId(),
                notificationTitle,
                notificationMessage,
                NotificationType.REMINDER,
                reminder.getId(),
                "REMINDER"
        );

        // Mark as completed
        reminder.setStatus(ReminderStatus.COMPLETED);
        reminder.setLastError(null);
        reminderRepository.save(reminder);

        log.info("Successfully processed reminder id={} for user={}", reminder.getId(), reminder.getUser().getId());
    }

    private void handleReminderFailure(Reminder reminder, Exception ex) {
        log.error("Failed to process reminder id={}: {}", reminder.getId(), ex.getMessage());

        int currentRetries = reminder.getRetryCount() + 1;
        reminder.setRetryCount(currentRetries);
        reminder.setLastError(ex.getMessage());

        if (currentRetries >= reminder.getMaxRetries()) {
            reminder.setStatus(ReminderStatus.FAILED);
            log.warn("Reminder id={} exceeded max retries, marked as FAILED", reminder.getId());
        } else {
            // Exponential backoff: 2^retryCount * 5 minutes
            long backoffMinutes = (long) Math.pow(2, currentRetries) * 5;
            reminder.setNextRetryAt(Instant.now().plus(Duration.ofMinutes(backoffMinutes)));
            reminder.setStatus(ReminderStatus.PENDING);
            log.info("Reminder id={} scheduled for retry {} in {} minutes", reminder.getId(), currentRetries, backoffMinutes);
        }

        reminderRepository.save(reminder);
    }
}
