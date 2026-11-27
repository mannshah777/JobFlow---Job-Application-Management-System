package com.jobflow.resume;

import com.jobflow.common.FileStorageService;
import com.jobflow.exception.AccessDeniedException;
import com.jobflow.exception.ResourceNotFoundException;
import com.jobflow.resume.dto.ResumeUploadResponse;
import com.jobflow.resume.dto.ResumeVersionDto;
import com.jobflow.resume.entity.ResumeVersion;
import com.jobflow.user.UserService;
import com.jobflow.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final FileStorageService fileStorageService;
    private final UserService userService;

    @Transactional
    public ResumeUploadResponse uploadResume(UUID userId, MultipartFile file, String label, boolean isDefault) {
        User user = userService.getUserOrThrow(userId);

        if (label == null || label.trim().isEmpty()) {
            label = file.getOriginalFilename() != null ? file.getOriginalFilename() : "Resume";
        }

        String storedPath = fileStorageService.storeFile(file, userId);

        if (isDefault) {
            resumeRepository.findByUserIdAndIsDefaultTrue(userId)
                    .ifPresent(existing -> {
                        existing.setDefault(false);
                        resumeRepository.save(existing);
                    });
        }

        ResumeVersion version = ResumeVersion.builder()
                .user(user)
                .label(label.trim())
                .fileName(file.getOriginalFilename())
                .filePath(storedPath)
                .fileSize(file.getSize())
                .contentType(file.getContentType())
                .isDefault(isDefault)
                .build();

        ResumeVersion saved = resumeRepository.save(version);

        return ResumeUploadResponse.builder()
                .id(saved.getId())
                .label(saved.getLabel())
                .fileName(saved.getFileName())
                .fileSize(saved.getFileSize())
                .contentType(saved.getContentType())
                .build();
    }

    @Transactional(readOnly = true)
    public List<ResumeVersionDto> getUserResumes(UUID userId) {
        return resumeRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(ResumeVersionDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ResumeVersion getResumeOrThrow(UUID id, UUID userId) {
        return resumeRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("ResumeVersion", "id", id));
    }

    @Transactional(readOnly = true)
    public Resource getResumeFile(UUID id, UUID userId) {
        ResumeVersion version = getResumeOrThrow(id, userId);
        return fileStorageService.loadFileAsResource(version.getFilePath());
    }

    @Transactional
    public void deleteResume(UUID id, UUID userId) {
        ResumeVersion version = getResumeOrThrow(id, userId);
        fileStorageService.deleteFile(version.getFilePath());
        resumeRepository.delete(version);
    }
}
