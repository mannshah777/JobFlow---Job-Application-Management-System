package com.jobflow.analytics.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConversionRatesDto {
    private double interviewRate;
    private double offerRate;
    private double rejectionRate;
    private double responseRate;
}
