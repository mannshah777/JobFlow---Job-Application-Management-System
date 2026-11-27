package com.jobflow.export;

import com.jobflow.application.ApplicationRepository;
import com.jobflow.application.entity.Application;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.PrintWriter;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ExportService {

    private final ApplicationRepository applicationRepository;

    @Transactional(readOnly = true)
    public ByteArrayInputStream exportApplicationsToCsv(UUID userId) {
        List<Application> applications = applicationRepository.findByUserIdOrderByCreatedAtDesc(userId);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (PrintWriter writer = new PrintWriter(out, true, StandardCharsets.UTF_8)) {
            // Write CSV Header
            writer.println("ID,Company Name,Job Title,Status,Employment Type,Work Mode,Location,Salary Min,Salary Max,Currency,Applied Date,Deadline Date,Job URL,Contact Name,Contact Email,Starred,Created At");

            // Write Data Rows
            for (Application app : applications) {
                writer.printf("\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\"%n",
                        app.getId(),
                        escapeCsv(app.getCompanyName()),
                        escapeCsv(app.getJobTitle()),
                        app.getStatus(),
                        app.getEmploymentType(),
                        app.getWorkMode(),
                        escapeCsv(app.getLocation()),
                        app.getSalaryMin() != null ? app.getSalaryMin().toString() : "",
                        app.getSalaryMax() != null ? app.getSalaryMax().toString() : "",
                        escapeCsv(app.getSalaryCurrency()),
                        app.getAppliedDate() != null ? app.getAppliedDate().toString() : "",
                        app.getDeadlineDate() != null ? app.getDeadlineDate().toString() : "",
                        escapeCsv(app.getJobUrl()),
                        escapeCsv(app.getContactName()),
                        escapeCsv(app.getContactEmail()),
                        app.isStarred(),
                        app.getCreatedAt() != null ? app.getCreatedAt().toString() : ""
                );
            }
            writer.flush();
        }

        return new ByteArrayInputStream(out.toByteArray());
    }

    private String escapeCsv(String val) {
        if (val == null) return "";
        return val.replace("\"", "\"\"");
    }
}
