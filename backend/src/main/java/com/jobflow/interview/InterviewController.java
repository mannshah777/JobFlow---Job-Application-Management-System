package com.jobflow.interview;

import com.jobflow.common.ApiResponse;
import com.jobflow.interview.dto.InterviewRequest;
import com.jobflow.interview.dto.InterviewResponse;
import com.jobflow.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
@Tag(name = "Interview Management", description = "Endpoints for scheduling and managing interviews")
public class InterviewController {

    private final InterviewService interviewService;

    @PostMapping("/api/applications/{applicationId}/interviews")
    @Operation(summary = "Schedule an interview for an application")
    public ResponseEntity<ApiResponse<InterviewResponse>> scheduleInterview(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID applicationId,
            @Valid @RequestBody InterviewRequest request) {
        InterviewResponse response = interviewService.scheduleInterview(applicationId, principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Interview scheduled successfully", response));
    }

    @GetMapping("/api/applications/{applicationId}/interviews")
    @Operation(summary = "Get all interviews for an application")
    public ResponseEntity<ApiResponse<List<InterviewResponse>>> getInterviewsByApplication(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID applicationId) {
        List<InterviewResponse> list = interviewService.getInterviewsByApplication(applicationId, principal.getId());
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/api/interviews")
    @Operation(summary = "Get all interviews for authenticated user (for calendar view)")
    public ResponseEntity<ApiResponse<List<InterviewResponse>>> getAllUserInterviews(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<InterviewResponse> list = interviewService.getAllUserInterviews(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/api/interviews/upcoming")
    @Operation(summary = "Get upcoming scheduled interviews")
    public ResponseEntity<ApiResponse<List<InterviewResponse>>> getUpcomingInterviews(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<InterviewResponse> list = interviewService.getUpcomingInterviews(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PutMapping("/api/interviews/{id}")
    @Operation(summary = "Update an interview")
    public ResponseEntity<ApiResponse<InterviewResponse>> updateInterview(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody InterviewRequest request) {
        InterviewResponse response = interviewService.updateInterview(id, principal.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Interview updated successfully", response));
    }

    @PatchMapping("/api/interviews/{id}/cancel")
    @Operation(summary = "Cancel an interview")
    public ResponseEntity<ApiResponse<InterviewResponse>> cancelInterview(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        InterviewResponse response = interviewService.cancelInterview(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Interview cancelled", response));
    }

    @DeleteMapping("/api/interviews/{id}")
    @Operation(summary = "Delete an interview")
    public ResponseEntity<ApiResponse<Void>> deleteInterview(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        interviewService.deleteInterview(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Interview deleted successfully", null));
    }
}
