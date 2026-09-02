package com.carbontrack.service;

import com.carbontrack.dto.LoginResponse;
import com.carbontrack.dto.MessageResponse;
import com.carbontrack.dto.ResetPasswordRequest;
import com.carbontrack.entity.*;
import com.carbontrack.exception.BadRequestException;
import com.carbontrack.exception.UnauthorizedException;
import com.carbontrack.repository.AdminRepository;
import com.carbontrack.repository.UserRepository;
import com.carbontrack.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.client.RestClient;

import java.util.Map;

import java.time.LocalDate;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final FileStorageService fileStorageService;
    private final RestClient restClient;

    @Value("${app.google.client-id:}")
    private String googleClientId;

    public AuthService(UserRepository userRepository,
                       AdminRepository adminRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil,
                       FileStorageService fileStorageService) {
        this.userRepository = userRepository;
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.fileStorageService = fileStorageService;
        this.restClient = RestClient.builder().baseUrl("https://oauth2.googleapis.com").build();
    }

    /**
     * Registration workflow, step 1-3 of the requirements document:
     * user fills the form -> request stored with PENDING status ->
     * user cannot log in until approved.
     */
    public MessageResponse register(
            String firstName,
            String middleName,
            String lastName,
            Integer age,
            String gender,
            LocalDate dateOfBirth,
            String mobileNumber,
            String alternateContactNumber,
            String email,

            String houseNumber,
            String street,
            String area,
            String landmark,
            String city,
            String state,
            String country,
            String pinCode,

            String governmentIdType,
            MultipartFile document
    ) {

        if (userRepository.existsByEmail(email.trim().toLowerCase())) {
            throw new BadRequestException(
                    "An account with this email already exists."
            );
        }

        if (document == null || document.isEmpty()) {
            throw new BadRequestException(
                    "Government ID document is required."
            );
        }

        String storedFileName =
                fileStorageService.storeGovernmentIdDocument(document);

        User user = new User();

        user.setFirstName(firstName);
        user.setMiddleName(middleName);
        user.setLastName(lastName);
        user.setAge(age);
        user.setGender(parseGender(gender));
        user.setDateOfBirth(dateOfBirth);
        user.setMobileNumber(mobileNumber);
        user.setAlternateContactNumber(alternateContactNumber);
        user.setEmail(email.trim().toLowerCase());

        // ==========================================
        // GENERATE TEMPORARY PASSWORD
        // ==========================================
        String temporaryPassword =
                java.util.UUID.randomUUID().toString();

        // Store encrypted password in database
        user.setPassword(
                passwordEncoder.encode(temporaryPassword)
        );

        // ==========================================
        // ADDRESS
        // ==========================================
        Address address = new Address(
                houseNumber,
                street,
                area,
                landmark,
                city,
                state,
                country,
                pinCode
        );

        user.setAddress(address);

        // ==========================================
        // GOVERNMENT ID
        // ==========================================
        user.setGovernmentIdType(
                parseGovernmentIdType(governmentIdType)
        );

        user.setDocumentPath(storedFileName);

        // ==========================================
        // ACCOUNT STATUS
        // ==========================================
        user.setStatus(UserStatus.PENDING);

        // ==========================================
        // SAVE USER
        // ==========================================
        userRepository.save(user);

        return new MessageResponse(
                "Registration submitted successfully. " +
                        "Your account will be available after administrator approval."
        );
    }

    /**
     * Single login endpoint for both roles: checks the Admin table
     * first (predefined backend-created credentials), then falls
     * back to the User table (must be APPROVED).
     */
    public LoginResponse login(String emailOrUsername, String password) {
        String identifier = emailOrUsername == null ? "" : emailOrUsername.trim();

        var adminMatch = adminRepository.findByUsername(identifier)
                .or(() -> adminRepository.findByEmail(identifier.toLowerCase()));

        if (adminMatch.isPresent()) {
            Admin admin = adminMatch.get();
            if (!passwordEncoder.matches(password, admin.getPassword())) {
                throw new UnauthorizedException("Invalid email/username or password.");
            }
            String token = jwtUtil.generateToken(admin.getUsername(), Role.ROLE_ADMIN.name(), admin.getId());
            return new LoginResponse(token, Role.ROLE_ADMIN.name(), admin.getId(), admin.getUsername(), admin.getEmail(), false);
        }

        User user = userRepository.findByEmail(identifier.toLowerCase())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password."));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new UnauthorizedException("Invalid email or password.");
        }

        if (user.getStatus() == UserStatus.PENDING) {
            throw new UnauthorizedException("Your registration is still pending administrator approval.");
        }

        if (user.getStatus() == UserStatus.REJECTED) {
            throw new UnauthorizedException("Your registration request was rejected. Please contact support.");
        }

        String token = jwtUtil.generateToken(user.getEmail(), Role.ROLE_USER.name(), user.getId());
        String fullName = (user.getFirstName() + " " + user.getLastName()).trim();

        return new LoginResponse(token, Role.ROLE_USER.name(), user.getId(), fullName, user.getEmail(), user.isFirstLogin());
    }

    /**
     * Verifies a Google Identity Services ID token with Google and signs
     * an existing, approved CarbonTrack user into the normal JWT session.
     * Google sign-in intentionally does not create accounts because
     * CarbonTrack registration requires administrator approval and a
     * government-ID document.
     */
    public LoginResponse loginWithGoogle(String credential) {
        if (credential == null || credential.isBlank()) {
            throw new UnauthorizedException("Google sign-in could not be completed.");
        }
        if (googleClientId == null || googleClientId.isBlank()) {
            throw new BadRequestException("Google sign-in is not configured on the server yet.");
        }

        final Map<String, Object> claims;
        try {
            claims = restClient.get()
                    .uri(uriBuilder -> uriBuilder.path("/tokeninfo").queryParam("id_token", credential).build())
                    .retrieve()
                    .body(Map.class);
        } catch (Exception ex) {
            throw new UnauthorizedException("Google sign-in token is invalid or expired.");
        }

        if (claims == null) {
            throw new UnauthorizedException("Google sign-in token is invalid.");
        }

        String audience = String.valueOf(claims.getOrDefault("aud", "")).trim();
        String issuer = String.valueOf(claims.getOrDefault("iss", "")).trim();
        String email = String.valueOf(claims.getOrDefault("email", "")).trim().toLowerCase();
        String emailVerified = String.valueOf(claims.getOrDefault("email_verified", "false")).trim();

        // Google's tokeninfo response exposes the ID-token expiration as the
        // `exp` claim (an epoch timestamp). It does not use `expires_in` for
        // ID-token validation. Checking `expires_in` here caused every valid
        // Google sign-in to be rejected because that field is absent.
        long expiresAt;
        try {
            expiresAt = Long.parseLong(String.valueOf(claims.getOrDefault("exp", "0")));
        } catch (NumberFormatException ex) {
            expiresAt = 0;
        }
        long nowEpochSeconds = java.time.Instant.now().getEpochSecond();

        String configuredClientId = googleClientId.trim();
        boolean validIssuer = "https://accounts.google.com".equals(issuer)
                || "accounts.google.com".equals(issuer);
        boolean validAudience = configuredClientId.equals(audience);
        boolean validExpiry = expiresAt > nowEpochSeconds;
        boolean verifiedEmail = Boolean.parseBoolean(emailVerified);

        if (!validAudience || !validIssuer || !validExpiry || !verifiedEmail || email.isBlank()) {
            throw new UnauthorizedException("The Google account could not be verified for CarbonTrack.");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UnauthorizedException(
                        "No CarbonTrack account is registered with this Google email. Please register first."
                ));

        if (user.getStatus() == UserStatus.PENDING) {
            throw new UnauthorizedException("Your registration is still pending administrator approval.");
        }
        if (user.getStatus() == UserStatus.REJECTED) {
            throw new UnauthorizedException("Your registration request was rejected. Please contact support.");
        }
        if (user.isFirstLogin()) {
            throw new UnauthorizedException("Please complete your first-time account setup using your CarbonTrack credentials before using Google sign-in.");
        }

        String token = jwtUtil.generateToken(user.getEmail(), Role.ROLE_USER.name(), user.getId());
        String fullName = (user.getFirstName() + " " + user.getLastName()).trim();
        return new LoginResponse(token, Role.ROLE_USER.name(), user.getId(), fullName, user.getEmail(), false);
    }

    /**
     * Mandatory first-time login flow: user logs in with the
     * temporary password -> system detects first login -> user
     * sets a new password -> account becomes fully active.
     */
    public MessageResponse resetPassword(ResetPasswordRequest request, Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new UnauthorizedException("Authentication is required to reset your password.");
        }

        String authenticatedEmail = authentication.getName();
        User user = userRepository.findByEmail(authenticatedEmail.trim().toLowerCase())
                .orElseThrow(() -> new BadRequestException("No account found for this email."));

        // Temporary password is no longer required here. The logged-in JWT
        // identifies the user and the new password is set directly.
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setFirstLogin(false);
        user.setActive(true);
        userRepository.save(user);

        return new MessageResponse("Password updated successfully. You can now use your new password to log in.");
    }

    private Gender parseGender(String value) {
        if (value == null || value.isBlank()) return null;
        try {
            return Gender.valueOf(value.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Gender must be MALE, FEMALE or OTHER.");
        }
    }

    private GovernmentIdType parseGovernmentIdType(String value) {

        if (value == null || value.isBlank()) {
            throw new BadRequestException("Government ID type is required.");
        }

        String normalized = value.trim()
                .toUpperCase()
                .replace("-", "_")
                .replace(" ", "_");

        try {
            return GovernmentIdType.valueOf(normalized);
        } catch (IllegalArgumentException e) {
            throw new BadRequestException(
                    "Invalid Government ID type: " + value
            );
        }
    }
}

