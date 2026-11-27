package com.jobflow.interview;

import com.jobflow.interview.entity.Interview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InterviewRepository extends JpaRepository<Interview, UUID> {
    List<Interview> findByApplicationIdAndUserIdOrderByScheduledAtDesc(UUID applicationId, UUID userId);
    List<Interview> findByUserIdOrderByScheduledAtAsc(UUID userId);
    Optional<Interview> findByIdAndUserId(UUID id, UUID userId);

    @Query("SELECT i FROM Interview i WHERE i.user.id = :userId AND i.scheduledAt >= :now AND i.status = 'SCHEDULED' ORDER BY i.scheduledAt ASC")
    List<Interview> findUpcomingByUserId(@Param("userId") UUID userId, @Param("now") Instant now);

    @Query("SELECT COUNT(i) FROM Interview i WHERE i.user.id = :userId AND i.scheduledAt >= :now AND i.status = 'SCHEDULED'")
    long countUpcomingByUserId(@Param("userId") UUID userId, @Param("now") Instant now);
}
