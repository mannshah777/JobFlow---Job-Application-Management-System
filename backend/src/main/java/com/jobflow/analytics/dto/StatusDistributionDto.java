package com.jobflow.analytics.dto;

import com.jobflow.application.enums.ApplicationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StatusDistributionDto {
    private ApplicationStatus status;
    private long count;
    private double percentage;
}
