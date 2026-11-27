package com.jobflow.notification.dto;

import com.jobflow.notification.entity.Notification;
import com.jobflow.notification.enums.NotificationType;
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
public class NotificationDto {
    private UUID id;
    private String title;
    private String message;
    private NotificationType type;
    private boolean read;
    private UUID relatedEntityId;
    private String relatedEntityType;
    private Instant createdAt;

    public static NotificationDto fromEntity(Notification entity) {
        if (entity == null) return null;
        return NotificationDto.builder()
                .id(entity.getId())
                .title(entity.getTitle())
                .message(entity.getMessage())
                .type(entity.getType())
                .read(entity.isRead())
                .relatedEntityId(entity.getRelatedEntityId())
                .relatedEntityType(entity.getRelatedEntityType())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
