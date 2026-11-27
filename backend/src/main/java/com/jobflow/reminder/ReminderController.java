package com.jobflow.reminder;

import com.jobflow.common.ApiResponse;
import com.jobflow.reminder.dto.ReminderRequest;
import com.jobflow.reminder.dto.ReminderResponse;
import com.jobflow.reminder.enums.ReminderStatus;
import com.jobflow.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/reminders")
@RequiredArgsConstructor
@Tag(name = "Reminders", description = "Endpoints for scheduling, completing, and managing follow-up reminders")
public class ReminderController {

    private final ReminderService reminderService;

    @PostMapping
    @Operation(summary = "Create a new reminder")
    public ResponseEntity<ApiResponse<ReminderResponse>> createReminder(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ReminderRequest request) {
        ReminderResponse response = reminderService.createReminder(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Reminder created successfully", response));
    }

    @GetMapping
    @Operation(summary = "Get list of reminders for user")
    public ResponseEntity<ApiResponse<List<ReminderResponse>>> getUserReminders(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(value = "status", required = false) ReminderStatus status) {
        List<ReminderResponse> list = reminderService.getUserReminders(principal.getId(), status);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update reminder details")
    public ResponseEntity<ApiResponse<ReminderResponse>> updateReminder(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody ReminderRequest request) {
        ReminderResponse response = reminderService.updateReminder(id, principal.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Reminder updated successfully", response));
    }

    @PatchMapping("/{id}/complete")
    @Operation(summary = "Mark reminder as completed")
    public ResponseEntity<ApiResponse<ReminderResponse>> markCompleted(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        ReminderResponse response = reminderService.markCompleted(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Reminder marked as completed", response));
    }

    @PatchMapping("/{id}/cancel")
    @Operation(summary = "Cancel reminder")
    public ResponseEntity<ApiResponse<ReminderResponse>> cancelReminder(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        ReminderResponse response = reminderService.cancelReminder(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Reminder cancelled", response));
    }

    @PatchMapping("/{id}/reschedule")
    @Operation(summary = "Reschedule a reminder to a new datetime")
    public ResponseEntity<ApiResponse<ReminderResponse>> rescheduleReminder(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestBody Map<String, String> body) {
        Instant newDueAt = Instant.parse(body.get("dueAt"));
        ReminderResponse response = reminderService.rescheduleReminder(id, principal.getId(), newDueAt);
        return ResponseEntity.ok(ApiResponse.success("Reminder rescheduled successfully", response));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete reminder")
    public ResponseEntity<ApiResponse<Void>> deleteReminder(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        reminderService.deleteReminder(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Reminder deleted successfully", null));
    }
}
