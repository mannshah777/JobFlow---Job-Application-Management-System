package com.jobflow.activity;

import com.jobflow.activity.dto.ActivityLogDto;
import com.jobflow.activity.entity.ActivityLog;
import com.jobflow.activity.enums.ActivityEventType;
import com.jobflow.user.UserService;
import com.jobflow.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ActivityService {

    private final ActivityRepository activityRepository;
    private final UserService userService;

    @Transactional
    public void logActivity(UUID applicationId, UUID userId, ActivityEventType eventType, String description, String metadata) {
        User user = userService.getUserOrThrow(userId);

        ActivityLog log = ActivityLog.builder()
                .applicationId(applicationId)
                .user(user)
                .eventType(eventType)
                .description(description)
                .metadata(metadata)
                .build();

        activityRepository.save(log);
    }

    @Transactional(readOnly = true)
    public List<ActivityLogDto> getActivityForApplication(UUID applicationId, UUID userId) {
        return activityRepository.findByApplicationIdAndUserIdOrderByOccurredAtDesc(applicationId, userId)
                .stream()
                .map(ActivityLogDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ActivityLogDto> getRecentActivityForUser(UUID userId) {
        return activityRepository.findTop20ByUserIdOrderByOccurredAtDesc(userId)
                .stream()
                .map(ActivityLogDto::fromEntity)
                .collect(Collectors.toList());
    }
}
