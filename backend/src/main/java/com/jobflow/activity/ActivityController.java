package com.jobflow.activity;

import com.jobflow.activity.dto.ActivityLogDto;
import com.jobflow.common.ApiResponse;
import com.jobflow.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/applications/{applicationId}/activity")
@RequiredArgsConstructor
@Tag(name = "Activity Timeline", description = "Endpoints for viewing application activity and timeline logs")
public class ActivityController {

    private final ActivityService activityService;

    @GetMapping
    @Operation(summary = "Get activity logs for a specific job application")
    public ResponseEntity<ApiResponse<List<ActivityLogDto>>> getApplicationActivity(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID applicationId) {
        List<ActivityLogDto> logs = activityService.getActivityForApplication(applicationId, principal.getId());
        return ResponseEntity.ok(ApiResponse.success(logs));
    }
}
