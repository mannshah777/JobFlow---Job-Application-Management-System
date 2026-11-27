package com.jobflow.analytics;

import com.jobflow.analytics.dto.ConversionRatesDto;
import com.jobflow.analytics.dto.DashboardSummaryDto;
import com.jobflow.application.ApplicationRepository;
import com.jobflow.application.enums.ApplicationStatus;
import com.jobflow.interview.InterviewRepository;
import com.jobflow.reminder.ReminderRepository;
import com.jobflow.reminder.enums.ReminderStatus;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AnalyticsServiceTest {

    @Mock
    private ApplicationRepository applicationRepository;

    @Mock
    private InterviewRepository interviewRepository;

    @Mock
    private ReminderRepository reminderRepository;

    @InjectMocks
    private AnalyticsService analyticsService;

    private UUID userId;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
    }

    @Test
    @DisplayName("Should calculate conversion rates correctly based on active funnel formulas")
    void shouldCalculateConversionRatesCorrectly() {
        // total = 10, interested = 2 -> activeFunnel = 8
        when(applicationRepository.countByUserId(userId)).thenReturn(10L);
        when(applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.INTERESTED)).thenReturn(2L);
        when(applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.APPLIED)).thenReturn(2L);
        when(applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.ASSESSMENT)).thenReturn(2L);
        when(applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.INTERVIEW)).thenReturn(2L);
        when(applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.OFFER)).thenReturn(1L);
        when(applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.REJECTED)).thenReturn(1L);

        // interviewRate = (interview + offer) / 8 * 100 = 3/8 * 100 = 37.5%
        // offerRate = offer / 8 * 100 = 1/8 * 100 = 12.5%
        // rejectionRate = 1/8 * 100 = 12.5%
        // responseRate = (assessment + interview + offer + rejected) / 8 * 100 = 6/8 * 100 = 75.0%
        ConversionRatesDto rates = analyticsService.getConversionRates(userId);

        assertThat(rates).isNotNull();
        assertThat(rates.getInterviewRate()).isEqualTo(37.5);
        assertThat(rates.getOfferRate()).isEqualTo(12.5);
        assertThat(rates.getRejectionRate()).isEqualTo(12.5);
        assertThat(rates.getResponseRate()).isEqualTo(75.0);
    }

    @Test
    @DisplayName("Should handle empty datasets gracefully without division by zero")
    void shouldHandleEmptyDatasetGracefully() {
        when(applicationRepository.countByUserId(userId)).thenReturn(0L);
        when(applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.INTERESTED)).thenReturn(0L);

        ConversionRatesDto rates = analyticsService.getConversionRates(userId);

        assertThat(rates).isNotNull();
        assertThat(rates.getInterviewRate()).isEqualTo(0.0);
        assertThat(rates.getOfferRate()).isEqualTo(0.0);
        assertThat(rates.getRejectionRate()).isEqualTo(0.0);
        assertThat(rates.getResponseRate()).isEqualTo(0.0);
    }

    @Test
    @DisplayName("Should return complete dashboard summary metrics")
    void shouldReturnDashboardSummary() {
        when(applicationRepository.countByUserId(userId)).thenReturn(15L);
        when(applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.APPLIED)).thenReturn(5L);
        when(applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.ASSESSMENT)).thenReturn(2L);
        when(applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.INTERVIEW)).thenReturn(3L);
        when(applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.OFFER)).thenReturn(2L);
        when(applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.REJECTED)).thenReturn(3L);

        when(interviewRepository.countUpcomingByUserId(eq(userId), any())).thenReturn(2L);
        when(reminderRepository.countByUserIdAndStatus(userId, ReminderStatus.PENDING)).thenReturn(4L);
        when(reminderRepository.countOverdueByUserId(eq(userId), any())).thenReturn(1L);

        DashboardSummaryDto summary = analyticsService.getDashboardSummary(userId);

        assertThat(summary).isNotNull();
        assertThat(summary.getTotalApplications()).isEqualTo(15L);
        assertThat(summary.getInProgressApplications()).isEqualTo(10L); // 5 + 2 + 3
        assertThat(summary.getUpcomingInterviews()).isEqualTo(2L);
        assertThat(summary.getTotalOffers()).isEqualTo(2L);
        assertThat(summary.getPendingReminders()).isEqualTo(4L);
        assertThat(summary.getOverdueReminders()).isEqualTo(1L);
        assertThat(summary.getRejectedApplications()).isEqualTo(3L);
    }
}
