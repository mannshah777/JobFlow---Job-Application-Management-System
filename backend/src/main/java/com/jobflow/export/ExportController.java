package com.jobflow.export;

import com.jobflow.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.InputStreamResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.ByteArrayInputStream;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/applications/export")
@RequiredArgsConstructor
@Tag(name = "Data Export", description = "Endpoints for exporting application data to CSV")
public class ExportController {

    private final ExportService exportService;

    @GetMapping
    @Operation(summary = "Export all user applications to CSV file")
    public ResponseEntity<Resource> exportApplicationsCsv(@AuthenticationPrincipal UserPrincipal principal) {
        ByteArrayInputStream in = exportService.exportApplicationsToCsv(principal.getId());
        InputStreamResource file = new InputStreamResource(in);

        String filename = "jobflow-applications-" + LocalDate.now() + ".csv";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + filename)
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(file);
    }
}
