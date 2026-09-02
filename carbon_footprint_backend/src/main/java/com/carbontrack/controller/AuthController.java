package com.carbontrack.controller;

import com.carbontrack.dto.LoginRequest;
import com.carbontrack.dto.GoogleLoginRequest;
import com.carbontrack.dto.LoginResponse;
import com.carbontrack.dto.MessageResponse;
import com.carbontrack.dto.ResetPasswordRequest;
import com.carbontrack.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /**
     * Multipart registration endpoint. Field names match the
     * FormData built by frontend/src/components/Register.jsx.
     */
    @PostMapping(value = "/register", consumes = "multipart/form-data")
    public ResponseEntity<MessageResponse> register(
            @RequestParam String firstName,
            @RequestParam(required = false) String middleName,
            @RequestParam String lastName,
            @RequestParam(required = false) Integer age,
            @RequestParam(required = false) String gender,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate dateOfBirth,
            @RequestParam String mobileNumber,
            @RequestParam(required = false) String alternateContactNumber,
            @RequestParam String email,

            @RequestParam(required = false) String houseNumber,
            @RequestParam(required = false) String street,
            @RequestParam(required = false) String area,
            @RequestParam(required = false) String landmark,
            @RequestParam String city,
            @RequestParam String state,
            @RequestParam(required = false) String country,
            @RequestParam(required = false) String pinCode,

            @RequestParam String governmentIdType,
            @RequestParam("document") MultipartFile document
    ) {

        MessageResponse response = authService.register(
                firstName,
                middleName,
                lastName,
                age,
                gender,
                dateOfBirth,
                mobileNumber,
                alternateContactNumber,
                email,

                houseNumber,
                street,
                area,
                landmark,
                city,
                state,
                country,
                pinCode,

                governmentIdType,
                document
        );

        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request.getEmail(), request.getPassword()));
    }

    @PostMapping("/google")
    public ResponseEntity<LoginResponse> googleLogin(@Valid @RequestBody GoogleLoginRequest request) {
        return ResponseEntity.ok(authService.loginWithGoogle(request.getCredential()));
    }

    /**
     * Google Identity Services redirect-mode handler.
     *
     * Google posts the ID token as application/x-www-form-urlencoded.
     * The endpoint verifies Google's CSRF double-submit cookie, validates
     * the ID token through the same AuthService used by popup sign-in,
     * then redirects the browser back to the login page. The JWT and
     * login metadata are placed in the URL fragment so they are not sent
     * back to the backend as part of a subsequent HTTP request.
     */
    /**
     * If the redirect endpoint is opened directly in a browser, do not let
     * Spring Security/CORS return an "Invalid CORS request" page. This URL
     * is normally reached by Google after the user clicks Continue with Google.
     */
    @GetMapping("/google/redirect")
    public ResponseEntity<Void> googleRedirectInfo() {
        return redirectToLoginError("Please start Google sign-in from the CarbonTrack login page.");
    }

    @PostMapping(
            value = "/google/redirect",
            consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE
    )
    public ResponseEntity<Void> googleRedirectLogin(
            @RequestParam("credential") String credential,
            @RequestParam(value = "g_csrf_token", required = false) String csrfToken,
            HttpServletRequest request
    ) {
        try {
            String csrfCookie = null;
            if (request.getCookies() != null) {
                for (Cookie cookie : request.getCookies()) {
                    if ("g_csrf_token".equals(cookie.getName())) {
                        csrfCookie = cookie.getValue();
                        break;
                    }
                }
            }

            if (csrfCookie == null || csrfToken == null || !csrfCookie.equals(csrfToken)) {
                return redirectToLoginError("Google sign-in security check failed. Please try again.");
            }

            LoginResponse result = authService.loginWithGoogle(credential);

            String fragment = "google_token=" + encode(result.getAccessToken())
                    + "&role=" + encode(result.getRole())
                    + "&id=" + encode(String.valueOf(result.getId()))
                    + "&name=" + encode(result.getName())
                    + "&email=" + encode(result.getEmail())
                    + "&firstLogin=" + encode(String.valueOf(result.isFirstLogin()));

            return ResponseEntity.status(HttpStatus.FOUND)
                    .location(URI.create(normalizedFrontendUrl() + "/login#" + fragment))
                    .build();
        } catch (Exception ex) {
            return redirectToLoginError(
                    ex.getMessage() == null || ex.getMessage().isBlank()
                            ? "Google sign-in could not be completed."
                            : ex.getMessage()
            );
        }
    }

    private ResponseEntity<Void> redirectToLoginError(String message) {
        String location = normalizedFrontendUrl()
                + "/login#google_error=" + encode(message);
        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(location))
                .build();
    }

    private String normalizedFrontendUrl() {
        return frontendUrl == null ? "http://localhost:5173" : frontendUrl.replaceAll("/+$", "");
    }

    private String encode(String value) {
        return URLEncoder.encode(value == null ? "" : value, StandardCharsets.UTF_8);
    }

    @PostMapping("/reset-password")
    public ResponseEntity<MessageResponse> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(authService.resetPassword(request, authentication));
    }
}

