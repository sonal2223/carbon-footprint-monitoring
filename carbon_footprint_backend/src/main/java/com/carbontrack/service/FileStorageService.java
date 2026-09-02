package com.carbontrack.service;

import com.carbontrack.exception.BadRequestException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final List<String> ALLOWED_TYPES = List.of(
            "image/jpeg", "image/png", "application/pdf"
    );

    private static final long MAX_SIZE = 5L * 1024 * 1024; // 5 MB

    @Value("${app.upload.dir}")
    private String uploadDir;

    public String storeGovernmentIdDocument(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Government ID document is required.");
        }

        if (!ALLOWED_TYPES.contains(file.getContentType())) {
            throw new BadRequestException("Only JPG, JPEG, PNG or PDF files are allowed.");
        }

        if (file.getSize() > MAX_SIZE) {
            throw new BadRequestException("File size must be less than 5 MB.");
        }

        try {
            Path directory = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(directory);

            String original = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "document");
            String extension = original.contains(".") ? original.substring(original.lastIndexOf(".")) : "";
            String storedName = UUID.randomUUID() + extension;

            Path target = directory.resolve(storedName);
            Files.copy(file.getInputStream(), target);

            return storedName;
        } catch (IOException e) {
            throw new RuntimeException("Could not store the uploaded document.", e);
        }
    }
}

