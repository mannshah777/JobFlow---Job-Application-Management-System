package com.jobflow.analytics.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardSummaryDto {
    private long totalApplications;
    private long inProgressApplications;
    private long upcomingInterviews;
    private long totalOffers;
    private long pendingReminders;
    private long overdueReminders;
    private long rejectedApplications;
}
