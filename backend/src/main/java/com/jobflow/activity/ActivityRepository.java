package com.jobflow.activity;

import com.jobflow.activity.entity.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ActivityRepository extends JpaRepository<ActivityLog, UUID> {
    List<ActivityLog> findByApplicationIdAndUserIdOrderByOccurredAtDesc(UUID applicationId, UUID userId);
    List<ActivityLog> findTop20ByUserIdOrderByOccurredAtDesc(UUID userId);
}
