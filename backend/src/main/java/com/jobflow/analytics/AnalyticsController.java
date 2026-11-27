package com.jobflow.analytics;

import com.jobflow.analytics.dto.ApplicationTrendDto;
import com.jobflow.analytics.dto.ConversionRatesDto;
import com.jobflow.analytics.dto.DashboardSummaryDto;
import com.jobflow.analytics.dto.StatusDistributionDto;
import com.jobflow.common.ApiResponse;
import com.jobflow.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
@Tag(name = "Analytics & Reports", description = "Endpoints for KPI summary cards, trends, and conversion analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/summary")
    @Operation(summary = "Get high-level dashboard KPI summary metrics")
    public ResponseEntity<ApiResponse<DashboardSummaryDto>> getDashboardSummary(
            @AuthenticationPrincipal UserPrincipal principal) {
        DashboardSummaryDto summary = analyticsService.getDashboardSummary(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(summary));
    }

    @GetMapping("/status-distribution")
    @Operation(summary = "Get application breakdown by status")
    public ResponseEntity<ApiResponse<List<StatusDistributionDto>>> getStatusDistribution(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<StatusDistributionDto> distribution = analyticsService.getStatusDistribution(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(distribution));
    }

    @GetMapping("/application-trends")
    @Operation(summary = "Get application volume timeline trends")
    public ResponseEntity<ApiResponse<List<ApplicationTrendDto>>> getApplicationTrends(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(value = "days", defaultValue = "30") int days) {
        List<ApplicationTrendDto> trends = analyticsService.getApplicationTrends(principal.getId(), days);
        return ResponseEntity.ok(ApiResponse.success(trends));
    }

    @GetMapping("/conversion-rates")
    @Operation(summary = "Get interview, offer, rejection, and response conversion rates")
    public ResponseEntity<ApiResponse<ConversionRatesDto>> getConversionRates(
            @AuthenticationPrincipal UserPrincipal principal) {
        ConversionRatesDto rates = analyticsService.getConversionRates(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(rates));
    }
}
