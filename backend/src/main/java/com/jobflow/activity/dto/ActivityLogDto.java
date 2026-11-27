package com.jobflow.activity.dto;

import com.jobflow.activity.entity.ActivityLog;
import com.jobflow.activity.enums.ActivityEventType;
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
public class ActivityLogDto {
    private UUID id;
    private UUID applicationId;
    private ActivityEventType eventType;
    private String description;
    private String metadata;
    private Instant occurredAt;

    public static ActivityLogDto fromEntity(ActivityLog log) {
        if (log == null) return null;
        return ActivityLogDto.builder()
                .id(log.getId())
                .applicationId(log.getApplicationId())
                .eventType(log.getEventType())
                .description(log.getDescription())
                .metadata(log.getMetadata())
                .occurredAt(log.getOccurredAt())
                .build();
    }
}
