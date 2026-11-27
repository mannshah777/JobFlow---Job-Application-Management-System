package com.jobflow.application.dto;

import com.jobflow.application.entity.ApplicationStatusHistory;
import com.jobflow.application.enums.ApplicationStatus;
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
public class StatusHistoryDto {
    private UUID id;
    private ApplicationStatus fromStatus;
    private ApplicationStatus toStatus;
    private String note;
    private Instant changedAt;

    public static StatusHistoryDto fromEntity(ApplicationStatusHistory history) {
        if (history == null) return null;
        return StatusHistoryDto.builder()
                .id(history.getId())
                .fromStatus(history.getFromStatus())
                .toStatus(history.getToStatus())
                .note(history.getNote())
                .changedAt(history.getChangedAt())
                .build();
    }
}
