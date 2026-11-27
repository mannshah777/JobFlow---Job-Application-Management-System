package com.jobflow.application.dto;

import com.jobflow.application.enums.ApplicationStatus;
import com.jobflow.application.enums.EmploymentType;
import com.jobflow.application.enums.WorkMode;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationRequest {

    @NotBlank(message = "Company name is required")
    @Size(max = 255, message = "Company name must not exceed 255 characters")
    private String companyName;

    @NotBlank(message = "Job title is required")
    @Size(max = 255, message = "Job title must not exceed 255 characters")
    private String jobTitle;

    @Size(max = 1000, message = "Job URL must not exceed 1000 characters")
    private String jobUrl;

    @Size(max = 255, message = "Location must not exceed 255 characters")
    private String location;

    @NotNull(message = "Employment type is required")
    @Builder.Default
    private EmploymentType employmentType = EmploymentType.FULL_TIME;

    @NotNull(message = "Work mode is required")
    @Builder.Default
    private WorkMode workMode = WorkMode.ON_SITE;

    @NotNull(message = "Status is required")
    @Builder.Default
    private ApplicationStatus status = ApplicationStatus.INTERESTED;

    private BigDecimal salaryMin;
    private BigDecimal salaryMax;

    @Builder.Default
    private String salaryCurrency = "USD";

    private LocalDate appliedDate;
    private LocalDate deadlineDate;
    private String jobDescription;
    private String personalNotes;
    private UUID resumeVersionId;

    @Size(max = 255, message = "Contact name must not exceed 255 characters")
    private String contactName;

    @Size(max = 255, message = "Contact email must not exceed 255 characters")
    private String contactEmail;

    @Size(max = 50, message = "Contact phone must not exceed 50 characters")
    private String contactPhone;

    @Size(max = 255, message = "Referral source must not exceed 255 characters")
    private String referralSource;

    @Builder.Default
    private Integer priority = 0;

    @Builder.Default
    private boolean starred = false;
}
