package com.jobflow.application;

import com.jobflow.application.dto.*;
import com.jobflow.application.enums.ApplicationStatus;
import com.jobflow.application.enums.EmploymentType;
import com.jobflow.common.ApiResponse;
import com.jobflow.common.PageResponse;
import com.jobflow.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
@Tag(name = "Job Applications", description = "Endpoints for managing job applications, status transitions, and notes")
public class ApplicationController {

    private final ApplicationService applicationService;

    @PostMapping
    @Operation(summary = "Create a new job application")
    public ResponseEntity<ApiResponse<ApplicationResponse>> createApplication(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ApplicationRequest request) {
        ApplicationResponse response = applicationService.createApplication(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Application created successfully", response));
    }

    @GetMapping
    @Operation(summary = "Get paginated, filtered, and sorted list of job applications")
    public ResponseEntity<ApiResponse<PageResponse<ApplicationResponse>>> getApplications(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "status", required = false) ApplicationStatus status,
            @RequestParam(value = "location", required = false) String location,
            @RequestParam(value = "employmentType", required = false) EmploymentType employmentType,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "10") int size,
            @RequestParam(value = "sortBy", defaultValue = "createdAt") String sortBy,
            @RequestParam(value = "sortDir", defaultValue = "desc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        PageResponse<ApplicationResponse> response = applicationService.getApplications(
                principal.getId(), search, status, location, employmentType, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/pipeline")
    @Operation(summary = "Get all applications grouped for Kanban pipeline board")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getPipelineApplications(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<ApplicationResponse> list = applicationService.getAllApplicationsForPipeline(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get detailed information for a specific application")
    public ResponseEntity<ApiResponse<ApplicationResponse>> getApplication(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        ApplicationResponse response = applicationService.getApplication(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing application")
    public ResponseEntity<ApiResponse<ApplicationResponse>> updateApplication(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody ApplicationRequest request) {
        ApplicationResponse response = applicationService.updateApplication(id, principal.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Application updated successfully", response));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Change the status of an application")
    public ResponseEntity<ApiResponse<ApplicationResponse>> changeStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody StatusChangeRequest request) {
        ApplicationResponse response = applicationService.changeStatus(id, principal.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Status updated successfully", response));
    }

    @PatchMapping("/{id}/star")
    @Operation(summary = "Toggle starred status of an application")
    public ResponseEntity<ApiResponse<ApplicationResponse>> toggleStar(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        ApplicationResponse response = applicationService.toggleStar(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/{id}/notes")
    @Operation(summary = "Add a personal note to an application")
    public ResponseEntity<ApiResponse<ApplicationResponse>> addNote(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody AddNoteRequest request) {
        ApplicationResponse response = applicationService.addNote(id, principal.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Note added successfully", response));
    }

    @GetMapping("/{id}/history")
    @Operation(summary = "Get status change history for an application")
    public ResponseEntity<ApiResponse<List<StatusHistoryDto>>> getStatusHistory(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        List<StatusHistoryDto> history = applicationService.getStatusHistory(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success(history));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an application")
    public ResponseEntity<ApiResponse<Void>> deleteApplication(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        applicationService.deleteApplication(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Application deleted successfully", null));
    }
}
