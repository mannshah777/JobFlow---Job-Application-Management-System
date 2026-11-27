package com.jobflow.analytics;

import com.jobflow.analytics.dto.ApplicationTrendDto;
import com.jobflow.analytics.dto.ConversionRatesDto;
import com.jobflow.analytics.dto.DashboardSummaryDto;
import com.jobflow.analytics.dto.StatusDistributionDto;
import com.jobflow.application.ApplicationRepository;
import com.jobflow.application.entity.Application;
import com.jobflow.application.enums.ApplicationStatus;
import com.jobflow.interview.InterviewRepository;
import com.jobflow.reminder.ReminderRepository;
import com.jobflow.reminder.enums.ReminderStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final ApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;
    private final ReminderRepository reminderRepository;

    @Transactional(readOnly = true)
    public DashboardSummaryDto getDashboardSummary(UUID userId) {
        long total = applicationRepository.countByUserId(userId);
        long applied = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.APPLIED);
        long assessment = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.ASSESSMENT);
        long interview = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.INTERVIEW);
        long offers = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.OFFER);
        long rejected = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.REJECTED);

        long upcomingInterviews = interviewRepository.countUpcomingByUserId(userId, Instant.now());
        long pendingReminders = reminderRepository.countByUserIdAndStatus(userId, ReminderStatus.PENDING);
        long overdueReminders = reminderRepository.countOverdueByUserId(userId, Instant.now());

        return DashboardSummaryDto.builder()
                .totalApplications(total)
                .inProgressApplications(applied + assessment + interview)
                .upcomingInterviews(upcomingInterviews)
                .totalOffers(offers)
                .pendingReminders(pendingReminders)
                .overdueReminders(overdueReminders)
                .rejectedApplications(rejected)
                .build();
    }

    @Transactional(readOnly = true)
    public List<StatusDistributionDto> getStatusDistribution(UUID userId) {
        List<Object[]> rawCounts = applicationRepository.countApplicationsByStatus(userId);
        Map<ApplicationStatus, Long> countsMap = new EnumMap<>(ApplicationStatus.class);

        for (ApplicationStatus status : ApplicationStatus.values()) {
            countsMap.put(status, 0L);
        }

        long total = 0;
        for (Object[] row : rawCounts) {
            ApplicationStatus status = (ApplicationStatus) row[0];
            Long count = (Long) row[1];
            countsMap.put(status, count);
            total += count;
        }

        final long grandTotal = total;
        return Arrays.stream(ApplicationStatus.values())
                .map(status -> {
                    long count = countsMap.get(status);
                    double percentage = grandTotal > 0 ? (count * 100.0) / grandTotal : 0.0;
                    return StatusDistributionDto.builder()
                            .status(status)
                            .count(count)
                            .percentage(Math.round(percentage * 10.0) / 10.0)
                            .build();
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ApplicationTrendDto> getApplicationTrends(UUID userId, int days) {
        if (days <= 0) days = 30;
        LocalDate startDate = LocalDate.now().minusDays(days - 1L);

        List<Application> applications = applicationRepository.findByUserIdOrderByCreatedAtDesc(userId);

        Map<LocalDate, Long> countByDate = new HashMap<>();
        for (int i = 0; i < days; i++) {
            countByDate.put(startDate.plusDays(i), 0L);
        }

        for (Application app : applications) {
            LocalDate appDate = app.getAppliedDate();
            if (appDate == null && app.getCreatedAt() != null) {
                appDate = app.getCreatedAt().atZone(ZoneOffset.UTC).toLocalDate();
            }
            if (appDate != null && !appDate.isBefore(startDate)) {
                countByDate.computeIfPresent(appDate, (k, v) -> v + 1);
            }
        }

        return countByDate.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> ApplicationTrendDto.builder()
                        .date(entry.getKey())
                        .count(entry.getValue())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ConversionRatesDto getConversionRates(UUID userId) {
        long total = applicationRepository.countByUserId(userId);
        long interested = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.INTERESTED);
        long applied = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.APPLIED);
        long assessment = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.ASSESSMENT);
        long interview = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.INTERVIEW);
        long offer = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.OFFER);
        long rejected = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.REJECTED);

        long activeFunnel = total - interested;

        if (activeFunnel <= 0) {
            return ConversionRatesDto.builder()
                    .interviewRate(0.0)
                    .offerRate(0.0)
                    .rejectionRate(0.0)
                    .responseRate(0.0)
                    .build();
        }

        double interviewRate = ((double) (interview + offer) / activeFunnel) * 100.0;
        double offerRate = ((double) offer / activeFunnel) * 100.0;
        double rejectionRate = ((double) rejected / activeFunnel) * 100.0;
        long responses = assessment + interview + offer + rejected;
        double responseRate = ((double) responses / activeFunnel) * 100.0;

        return ConversionRatesDto.builder()
                .interviewRate(Math.round(interviewRate * 10.0) / 10.0)
                .offerRate(Math.round(offerRate * 10.0) / 10.0)
                .rejectionRate(Math.round(rejectionRate * 10.0) / 10.0)
                .responseRate(Math.round(responseRate * 10.0) / 10.0)
                .build();
    }
}
