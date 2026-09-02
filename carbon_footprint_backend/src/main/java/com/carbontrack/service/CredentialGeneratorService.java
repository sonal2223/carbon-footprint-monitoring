package com.carbontrack.service;

import com.carbontrack.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;

@Service
public class CredentialGeneratorService {

    private static final String UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    private static final String LOWER = "abcdefghijkmnpqrstuvwxyz";
    private static final String DIGITS = "23456789";
    private static final String SYMBOLS = "!@#$%";
    private static final String ALL = UPPER + LOWER + DIGITS + SYMBOLS;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository userRepository;

    public CredentialGeneratorService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /** e.g. "john.doe" -> "john.doe" / "john.doe1" / "john.doe2" if taken. */
    public String generateUsername(String firstName, String lastName) {
        String base = ((firstName == null ? "" : firstName.trim().toLowerCase())
                + "."
                + (lastName == null ? "" : lastName.trim().toLowerCase()))
                .replaceAll("[^a-z.]", "");

        if (base.isBlank()) {
            base = "user";
        }

        String candidate = base;
        int suffix = 1;
        while (userRepository.findByUsername(candidate).isPresent()) {
            candidate = base + suffix;
            suffix++;
        }
        return candidate;
    }

    /** 10-character temporary password with mixed character classes. */
    public String generateTemporaryPassword() {
        StringBuilder sb = new StringBuilder();
        sb.append(UPPER.charAt(RANDOM.nextInt(UPPER.length())));
        sb.append(LOWER.charAt(RANDOM.nextInt(LOWER.length())));
        sb.append(DIGITS.charAt(RANDOM.nextInt(DIGITS.length())));
        sb.append(SYMBOLS.charAt(RANDOM.nextInt(SYMBOLS.length())));
        for (int i = 0; i < 6; i++) {
            sb.append(ALL.charAt(RANDOM.nextInt(ALL.length())));
        }
        return sb.toString();
    }
}

