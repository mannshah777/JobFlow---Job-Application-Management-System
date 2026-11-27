package com.jobflow.application;

import com.jobflow.application.entity.Application;
import com.jobflow.application.enums.ApplicationStatus;
import com.jobflow.application.enums.EmploymentType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, UUID> {

    Optional<Application> findByIdAndUserId(UUID id, UUID userId);

    List<Application> findByUserIdOrderByCreatedAtDesc(UUID userId);

    @Query("SELECT a FROM Application a WHERE a.user.id = :userId " +
           "AND (:search = '' OR LOWER(a.companyName) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(a.jobTitle) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "AND (:status IS NULL OR a.status = :status) " +
           "AND (:location = '' OR LOWER(a.location) LIKE LOWER(CONCAT('%', :location, '%'))) " +
           "AND (:employmentType IS NULL OR a.employmentType = :employmentType)")
    Page<Application> searchApplications(
            @Param("userId") UUID userId,
            @Param("search") String search,
            @Param("status") ApplicationStatus status,
            @Param("location") String location,
            @Param("employmentType") EmploymentType employmentType,
            Pageable pageable
    );

    @Query("SELECT a.status, COUNT(a) FROM Application a WHERE a.user.id = :userId GROUP BY a.status")
    List<Object[]> countApplicationsByStatus(@Param("userId") UUID userId);

    long countByUserId(UUID userId);

    long countByUserIdAndStatus(UUID userId, ApplicationStatus status);

    @Query("SELECT a FROM Application a WHERE a.user.id = :userId ORDER BY a.updatedAt DESC")
    List<Application> findTop5Recent(@Param("userId") UUID userId, Pageable pageable);
}
