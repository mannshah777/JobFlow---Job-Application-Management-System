package com.jobflow.reminder;

import com.jobflow.reminder.entity.Reminder;
import com.jobflow.reminder.enums.ReminderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ReminderRepository extends JpaRepository<Reminder, UUID> {

    List<Reminder> findByUserIdOrderByDueAtAsc(UUID userId);

    List<Reminder> findByUserIdAndStatusOrderByDueAtAsc(UUID userId, ReminderStatus status);

    Optional<Reminder> findByIdAndUserId(UUID id, UUID userId);

    @Query(value = "SELECT * FROM reminders r " +
                   "WHERE r.status = 'PENDING' " +
                   "AND r.due_at <= :now " +
                   "AND r.retry_count < r.max_retries " +
                   "ORDER BY r.due_at ASC " +
                   "LIMIT :limit " +
                   "FOR UPDATE SKIP LOCKED",
           nativeQuery = true)
    List<Reminder> claimDueRemindersForProcessing(@Param("now") Instant now, @Param("limit") int limit);

    long countByUserIdAndStatus(UUID userId, ReminderStatus status);

    @Query("SELECT COUNT(r) FROM Reminder r WHERE r.user.id = :userId AND r.dueAt < :now AND r.status = 'PENDING'")
    long countOverdueByUserId(@Param("userId") UUID userId, @Param("now") Instant now);
}
