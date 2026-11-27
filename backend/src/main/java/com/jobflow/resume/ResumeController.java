package com.jobflow.resume;

import com.jobflow.common.ApiResponse;
import com.jobflow.resume.dto.ResumeUploadResponse;
import com.jobflow.resume.dto.ResumeVersionDto;
import com.jobflow.resume.entity.ResumeVersion;
import com.jobflow.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/resumes")
@RequiredArgsConstructor
@Tag(name = "Resume Management", description = "Endpoints for managing resume versions and uploads")
public class ResumeController {

    private final ResumeService resumeService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload a new resume file (PDF or DOCX)")
    public ResponseEntity<ApiResponse<ResumeUploadResponse>> uploadResume(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "label", required = false) String label,
            @RequestParam(value = "isDefault", defaultValue = "false") boolean isDefault) {
        ResumeUploadResponse response = resumeService.uploadResume(principal.getId(), file, label, isDefault);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Resume uploaded successfully", response));
    }

    @GetMapping
    @Operation(summary = "Get list of user's uploaded resume versions")
    public ResponseEntity<ApiResponse<List<ResumeVersionDto>>> getUserResumes(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<ResumeVersionDto> list = resumeService.getUserResumes(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/{id}/download")
    @Operation(summary = "Securely download a resume file")
    public ResponseEntity<Resource> downloadResume(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        ResumeVersion version = resumeService.getResumeOrThrow(id, principal.getId());
        Resource resource = resumeService.getResumeFile(id, principal.getId());

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(version.getContentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + version.getFileName() + "\"")
                .body(resource);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a resume version")
    public ResponseEntity<ApiResponse<Void>> deleteResume(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        resumeService.deleteResume(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Resume deleted successfully", null));
    }
}
