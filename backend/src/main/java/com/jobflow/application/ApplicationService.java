package com.jobflow.application;

import com.jobflow.activity.ActivityService;
import com.jobflow.activity.enums.ActivityEventType;
import com.jobflow.application.dto.*;
import com.jobflow.application.entity.Application;
import com.jobflow.application.entity.ApplicationStatusHistory;
import com.jobflow.application.enums.ApplicationStatus;
import com.jobflow.application.enums.EmploymentType;
import com.jobflow.common.PageResponse;
import com.jobflow.exception.ResourceNotFoundException;
import com.jobflow.resume.ResumeRepository;
import com.jobflow.resume.entity.ResumeVersion;
import com.jobflow.user.UserService;
import com.jobflow.user.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final ApplicationStatusHistoryRepository statusHistoryRepository;
    private final ResumeRepository resumeRepository;
    private final UserService userService;
    private final ActivityService activityService;

    @Transactional
    public ApplicationResponse createApplication(UUID userId, ApplicationRequest request) {
        User user = userService.getUserOrThrow(userId);

        ResumeVersion resumeVersion = null;
        if (request.getResumeVersionId() != null) {
            resumeVersion = resumeRepository.findByIdAndUserId(request.getResumeVersionId(), userId)
                    .orElse(null);
        }

        Application application = Application.builder()
                .user(user)
                .companyName(request.getCompanyName().trim())
                .jobTitle(request.getJobTitle().trim())
                .jobUrl(request.getJobUrl())
                .location(request.getLocation())
                .employmentType(request.getEmploymentType())
                .workMode(request.getWorkMode())
                .status(request.getStatus() != null ? request.getStatus() : ApplicationStatus.INTERESTED)
                .salaryMin(request.getSalaryMin())
                .salaryMax(request.getSalaryMax())
                .salaryCurrency(request.getSalaryCurrency() != null ? request.getSalaryCurrency() : "USD")
                .appliedDate(request.getAppliedDate() != null ? request.getAppliedDate() : (request.getStatus() == ApplicationStatus.APPLIED ? LocalDate.now() : null))
                .deadlineDate(request.getDeadlineDate())
                .jobDescription(request.getJobDescription())
                .personalNotes(request.getPersonalNotes())
                .resumeVersion(resumeVersion)
                .contactName(request.getContactName())
                .contactEmail(request.getContactEmail())
                .contactPhone(request.getContactPhone())
                .referralSource(request.getReferralSource())
                .priority(request.getPriority() != null ? request.getPriority() : 0)
                .starred(request.isStarred())
                .build();

        Application saved = applicationRepository.save(application);

        // Record initial status in history
        ApplicationStatusHistory history = ApplicationStatusHistory.builder()
                .application(saved)
                .fromStatus(null)
                .toStatus(saved.getStatus())
                .note("Application created")
                .changedBy(user)
                .build();
        statusHistoryRepository.save(history);

        // Log activity
        activityService.logActivity(
                saved.getId(),
                userId,
                ActivityEventType.APPLICATION_CREATED,
                "Created application for " + saved.getJobTitle() + " at " + saved.getCompanyName(),
                null
        );

        return ApplicationResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public ApplicationResponse getApplication(UUID id, UUID userId) {
        Application application = getApplicationOrThrow(id, userId);
        return ApplicationResponse.fromEntity(application);
    }

    @Transactional(readOnly = true)
    public PageResponse<ApplicationResponse> getApplications(
            UUID userId,
            String search,
            ApplicationStatus status,
            String location,
            EmploymentType employmentType,
            Pageable pageable) {

        Page<Application> page = applicationRepository.searchApplications(
                userId,
                search != null ? search.trim() : "",
                status,
                location != null ? location.trim() : "",
                employmentType,
                pageable
        );

        List<ApplicationResponse> content = page.getContent()
                .stream()
                .map(ApplicationResponse::fromEntity)
                .collect(Collectors.toList());

        return new PageResponse<>(
                content,
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.isLast()
        );
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getAllApplicationsForPipeline(UUID userId) {
        return applicationRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(ApplicationResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public ApplicationResponse updateApplication(UUID id, UUID userId, ApplicationRequest request) {
        Application app = getApplicationOrThrow(id, userId);
        User user = userService.getUserOrThrow(userId);

        ResumeVersion resumeVersion = null;
        if (request.getResumeVersionId() != null) {
            resumeVersion = resumeRepository.findByIdAndUserId(request.getResumeVersionId(), userId)
                    .orElse(null);
        }

        // Check if status changed via update
        if (request.getStatus() != null && request.getStatus() != app.getStatus()) {
            ApplicationStatus oldStatus = app.getStatus();
            app.setStatus(request.getStatus());

            ApplicationStatusHistory history = ApplicationStatusHistory.builder()
                    .application(app)
                    .fromStatus(oldStatus)
                    .toStatus(request.getStatus())
                    .note("Status updated")
                    .changedBy(user)
                    .build();
            statusHistoryRepository.save(history);

            activityService.logActivity(
                    app.getId(),
                    userId,
                    ActivityEventType.STATUS_CHANGED,
                    "Status changed from " + oldStatus + " to " + request.getStatus(),
                    null
            );
        }

        app.setCompanyName(request.getCompanyName().trim());
        app.setJobTitle(request.getJobTitle().trim());
        app.setJobUrl(request.getJobUrl());
        app.setLocation(request.getLocation());
        app.setEmploymentType(request.getEmploymentType());
        app.setWorkMode(request.getWorkMode());
        app.setSalaryMin(request.getSalaryMin());
        app.setSalaryMax(request.getSalaryMax());
        if (request.getSalaryCurrency() != null) {
            app.setSalaryCurrency(request.getSalaryCurrency());
        }
        app.setAppliedDate(request.getAppliedDate());
        app.setDeadlineDate(request.getDeadlineDate());
        app.setJobDescription(request.getJobDescription());
        app.setPersonalNotes(request.getPersonalNotes());
        app.setResumeVersion(resumeVersion);
        app.setContactName(request.getContactName());
        app.setContactEmail(request.getContactEmail());
        app.setContactPhone(request.getContactPhone());
        app.setReferralSource(request.getReferralSource());
        if (request.getPriority() != null) {
            app.setPriority(request.getPriority());
        }
        app.setStarred(request.isStarred());

        Application updated = applicationRepository.save(app);
        return ApplicationResponse.fromEntity(updated);
    }

    @Transactional
    public ApplicationResponse changeStatus(UUID id, UUID userId, StatusChangeRequest request) {
        Application app = getApplicationOrThrow(id, userId);
        User user = userService.getUserOrThrow(userId);

        ApplicationStatus oldStatus = app.getStatus();
        if (oldStatus == request.getStatus()) {
            return ApplicationResponse.fromEntity(app);
        }

        app.setStatus(request.getStatus());

        if (request.getStatus() == ApplicationStatus.APPLIED && app.getAppliedDate() == null) {
            app.setAppliedDate(LocalDate.now());
        }

        Application updated = applicationRepository.save(app);

        ApplicationStatusHistory history = ApplicationStatusHistory.builder()
                .application(updated)
                .fromStatus(oldStatus)
                .toStatus(request.getStatus())
                .note(request.getNote())
                .changedBy(user)
                .build();
        statusHistoryRepository.save(history);

        activityService.logActivity(
                app.getId(),
                userId,
                ActivityEventType.STATUS_CHANGED,
                "Status moved from " + oldStatus + " to " + request.getStatus(),
                null
        );

        return ApplicationResponse.fromEntity(updated);
    }

    @Transactional
    public ApplicationResponse addNote(UUID id, UUID userId, AddNoteRequest request) {
        Application app = getApplicationOrThrow(id, userId);

        String currentNotes = app.getPersonalNotes() != null ? app.getPersonalNotes() : "";
        String timestamp = LocalDate.now().toString();
        String updatedNotes = currentNotes.isEmpty()
                ? "[" + timestamp + "] " + request.getNote()
                : currentNotes + "\n\n[" + timestamp + "] " + request.getNote();

        app.setPersonalNotes(updatedNotes);
        Application updated = applicationRepository.save(app);

        activityService.logActivity(
                app.getId(),
                userId,
                ActivityEventType.NOTE_ADDED,
                "Added a personal note to application",
                null
        );

        return ApplicationResponse.fromEntity(updated);
    }

    @Transactional
    public ApplicationResponse toggleStar(UUID id, UUID userId) {
        Application app = getApplicationOrThrow(id, userId);
        app.setStarred(!app.isStarred());
        return ApplicationResponse.fromEntity(applicationRepository.save(app));
    }

    @Transactional
    public void deleteApplication(UUID id, UUID userId) {
        Application app = getApplicationOrThrow(id, userId);
        applicationRepository.delete(app);
    }

    @Transactional(readOnly = true)
    public List<StatusHistoryDto> getStatusHistory(UUID id, UUID userId) {
        getApplicationOrThrow(id, userId);
        return statusHistoryRepository.findByApplicationIdOrderByChangedAtDesc(id)
                .stream()
                .map(StatusHistoryDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Application getApplicationOrThrow(UUID id, UUID userId) {
        return applicationRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Application", "id", id));
    }
}
