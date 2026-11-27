package com.jobflow.resume.dto;

import com.jobflow.resume.entity.ResumeVersion;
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
public class ResumeVersionDto {
    private UUID id;
    private String label;
    private String fileName;
    private Long fileSize;
    private String contentType;
    private boolean isDefault;
    private Instant createdAt;
    private Instant updatedAt;

    public static ResumeVersionDto fromEntity(ResumeVersion entity) {
        if (entity == null) return null;
        return ResumeVersionDto.builder()
                .id(entity.getId())
                .label(entity.getLabel())
                .fileName(entity.getFileName())
                .fileSize(entity.getFileSize())
                .contentType(entity.getContentType())
                .isDefault(entity.isDefault())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
