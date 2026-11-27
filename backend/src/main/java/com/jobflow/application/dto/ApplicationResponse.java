package com.jobflow.application.dto;

import com.jobflow.application.entity.Application;
import com.jobflow.application.enums.ApplicationStatus;
import com.jobflow.application.enums.EmploymentType;
import com.jobflow.application.enums.WorkMode;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationResponse {
    private UUID id;
    private String companyName;
    private String jobTitle;
    private String jobUrl;
    private String location;
    private EmploymentType employmentType;
    private WorkMode workMode;
    private ApplicationStatus status;
    private BigDecimal salaryMin;
    private BigDecimal salaryMax;
    private String salaryCurrency;
    private LocalDate appliedDate;
    private LocalDate deadlineDate;
    private String jobDescription;
    private String personalNotes;
    private UUID resumeVersionId;
    private String resumeLabel;
    private String contactName;
    private String contactEmail;
    private String contactPhone;
    private String referralSource;
    private Integer priority;
    private boolean starred;
    private Instant createdAt;
    private Instant updatedAt;

    public static ApplicationResponse fromEntity(Application entity) {
        if (entity == null) return null;
        return ApplicationResponse.builder()
                .id(entity.getId())
                .companyName(entity.getCompanyName())
                .jobTitle(entity.getJobTitle())
                .jobUrl(entity.getJobUrl())
                .location(entity.getLocation())
                .employmentType(entity.getEmploymentType())
                .workMode(entity.getWorkMode())
                .status(entity.getStatus())
                .salaryMin(entity.getSalaryMin())
                .salaryMax(entity.getSalaryMax())
                .salaryCurrency(entity.getSalaryCurrency())
                .appliedDate(entity.getAppliedDate())
                .deadlineDate(entity.getDeadlineDate())
                .jobDescription(entity.getJobDescription())
                .personalNotes(entity.getPersonalNotes())
                .resumeVersionId(entity.getResumeVersion() != null ? entity.getResumeVersion().getId() : null)
                .resumeLabel(entity.getResumeVersion() != null ? entity.getResumeVersion().getLabel() : null)
                .contactName(entity.getContactName())
                .contactEmail(entity.getContactEmail())
                .contactPhone(entity.getContactPhone())
                .referralSource(entity.getReferralSource())
                .priority(entity.getPriority())
                .starred(entity.isStarred())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
