package com.jobflow.resume;

import com.jobflow.resume.entity.ResumeVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ResumeRepository extends JpaRepository<ResumeVersion, UUID> {
    List<ResumeVersion> findByUserIdOrderByCreatedAtDesc(UUID userId);
    Optional<ResumeVersion> findByIdAndUserId(UUID id, UUID userId);
    Optional<ResumeVersion> findByUserIdAndIsDefaultTrue(UUID userId);
}
