package com.jobflow.application;

import com.jobflow.activity.ActivityService;
import com.jobflow.application.dto.ApplicationRequest;
import com.jobflow.application.dto.ApplicationResponse;
import com.jobflow.application.dto.StatusChangeRequest;
import com.jobflow.application.entity.Application;
import com.jobflow.application.enums.ApplicationStatus;
import com.jobflow.application.enums.EmploymentType;
import com.jobflow.application.enums.WorkMode;
import com.jobflow.exception.ResourceNotFoundException;
import com.jobflow.resume.ResumeRepository;
import com.jobflow.user.UserService;
import com.jobflow.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ApplicationServiceTest {

    @Mock
    private ApplicationRepository applicationRepository;

    @Mock
    private ApplicationStatusHistoryRepository statusHistoryRepository;

    @Mock
    private ResumeRepository resumeRepository;

    @Mock
    private UserService userService;

    @Mock
    private ActivityService activityService;

    @InjectMocks
    private ApplicationService applicationService;

    private User testUser;
    private Application testApplication;
    private UUID userId;
    private UUID applicationId;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        applicationId = UUID.randomUUID();

        testUser = User.builder()
                .email("test@example.com")
                .firstName("Jane")
                .lastName("Doe")
                .passwordHash("hashed")
                .active(true)
                .build();
        testUser.setId(userId);

        testApplication = Application.builder()
                .user(testUser)
                .companyName("Acme Corp")
                .jobTitle("Software Engineer")
                .status(ApplicationStatus.APPLIED)
                .employmentType(EmploymentType.FULL_TIME)
                .workMode(WorkMode.REMOTE)
                .salaryMin(new BigDecimal("100000"))
                .salaryMax(new BigDecimal("130000"))
                .appliedDate(LocalDate.now())
                .build();
        testApplication.setId(applicationId);
    }

    @Test
    @DisplayName("Should successfully create a new job application")
    void shouldCreateApplicationSuccessfully() {
        ApplicationRequest request = ApplicationRequest.builder()
                .companyName("Acme Corp")
                .jobTitle("Software Engineer")
                .status(ApplicationStatus.APPLIED)
                .employmentType(EmploymentType.FULL_TIME)
                .workMode(WorkMode.REMOTE)
                .build();

        when(userService.getUserOrThrow(userId)).thenReturn(testUser);
        when(applicationRepository.save(any(Application.class))).thenAnswer(invocation -> {
            Application a = invocation.getArgument(0);
            a.setId(applicationId);
            return a;
        });

        ApplicationResponse response = applicationService.createApplication(userId, request);

        assertThat(response).isNotNull();
        assertThat(response.getCompanyName()).isEqualTo("Acme Corp");
        assertThat(response.getJobTitle()).isEqualTo("Software Engineer");
        verify(applicationRepository, times(1)).save(any(Application.class));
        verify(statusHistoryRepository, times(1)).save(any());
        verify(activityService, times(1)).logActivity(any(), any(), any(), any(), any());
    }

    @Test
    @DisplayName("Should retrieve application when user is the owner")
    void shouldGetApplicationWhenOwner() {
        when(applicationRepository.findByIdAndUserId(applicationId, userId))
                .thenReturn(Optional.of(testApplication));

        ApplicationResponse response = applicationService.getApplication(applicationId, userId);

        assertThat(response).isNotNull();
        assertThat(response.getId()).isEqualTo(applicationId);
        assertThat(response.getCompanyName()).isEqualTo("Acme Corp");
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when application belongs to another user")
    void shouldThrowWhenApplicationBelongsToOtherUser() {
        UUID otherUserId = UUID.randomUUID();
        when(applicationRepository.findByIdAndUserId(applicationId, otherUserId))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> applicationService.getApplication(applicationId, otherUserId))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Application not found");
    }

    @Test
    @DisplayName("Should successfully change status and record status history")
    void shouldChangeStatusSuccessfully() {
        when(applicationRepository.findByIdAndUserId(applicationId, userId))
                .thenReturn(Optional.of(testApplication));
        when(userService.getUserOrThrow(userId)).thenReturn(testUser);
        when(applicationRepository.save(any(Application.class))).thenReturn(testApplication);

        StatusChangeRequest request = StatusChangeRequest.builder()
                .status(ApplicationStatus.INTERVIEW)
                .note("Invited to round 1 interview")
                .build();

        ApplicationResponse response = applicationService.changeStatus(applicationId, userId, request);

        assertThat(response).isNotNull();
        verify(statusHistoryRepository, times(1)).save(any());
        verify(activityService, times(1)).logActivity(any(), any(), any(), any(), any());
    }

    @Test
    @DisplayName("Should delete application when user is the owner")
    void shouldDeleteApplication() {
        when(applicationRepository.findByIdAndUserId(applicationId, userId))
                .thenReturn(Optional.of(testApplication));

        applicationService.deleteApplication(applicationId, userId);

        verify(applicationRepository, times(1)).delete(testApplication);
    }
}
