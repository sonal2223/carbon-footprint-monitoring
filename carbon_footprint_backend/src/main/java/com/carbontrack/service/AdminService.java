package com.carbontrack.service;

import com.carbontrack.dto.AdminUserUpdateRequest;
import com.carbontrack.dto.DashboardStatsResponse;
import com.carbontrack.dto.MessageResponse;
import com.carbontrack.dto.UserResponse;
import com.carbontrack.entity.Gender;
import com.carbontrack.entity.User;
import com.carbontrack.entity.UserStatus;
import com.carbontrack.exception.BadRequestException;
import com.carbontrack.exception.ResourceNotFoundException;
import com.carbontrack.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final CredentialGeneratorService credentialGeneratorService;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    public AdminService(
            UserRepository userRepository,
            CredentialGeneratorService credentialGeneratorService,
            EmailService emailService,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.credentialGeneratorService = credentialGeneratorService;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
    }

    // ============================================================
    // ADMIN DASHBOARD STATISTICS
    // ============================================================

    public DashboardStatsResponse getDashboardStats() {

        long total = userRepository.count();

        long active = userRepository.countByActiveTrue();

        long pending = userRepository.countByStatus(
                UserStatus.PENDING
        );

        long approved = userRepository.countByStatus(
                UserStatus.APPROVED
        );

        long rejected = userRepository.countByStatus(
                UserStatus.REJECTED
        );

        long male = userRepository.countByGenderAndStatus(
                Gender.MALE,
                UserStatus.APPROVED
        );

        long female = userRepository.countByGenderAndStatus(
                Gender.FEMALE,
                UserStatus.APPROVED
        );

        return new DashboardStatsResponse(
                total,
                active,
                pending,
                approved,
                rejected,
                male,
                female
        );
    }

    // ============================================================
    // GET ALL USERS
    // ============================================================

    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(UserResponse::from)
                .toList();
    }

    // ============================================================
    // GET USERS BY STATUS
    // ============================================================

    @Transactional(readOnly = true)
    public List<UserResponse> getUsersByStatus(String statusParam) {

        if ("ACTIVE".equalsIgnoreCase(statusParam)) {

            return userRepository.findAll()
                    .stream()
                    .filter(User::isActive)
                    .map(UserResponse::from)
                    .toList();
        }

        UserStatus status;

        try {

            status = UserStatus.valueOf(
                    statusParam.toUpperCase()
            );

        } catch (IllegalArgumentException e) {

            throw new BadRequestException(
                    "Status must be one of PENDING, APPROVED, REJECTED or ACTIVE."
            );
        }

        return userRepository.findByStatus(status)
                .stream()
                .map(UserResponse::from)
                .toList();
    }

    // ============================================================
    // GET SINGLE USER
    // ============================================================

    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id: " + id
                        )
                );

        return UserResponse.from(user);
    }

    // ============================================================
    // APPROVE USER
    // ============================================================

    @Transactional
    public MessageResponse approveUser(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found."
                        )
                );

        if (user.getStatus() != UserStatus.PENDING) {

            throw new BadRequestException(
                    "Only pending requests can be approved."
            );
        }

        // Generate username
        String username =
                credentialGeneratorService.generateUsername(
                        user.getFirstName(),
                        user.getLastName()
                );

        // Generate temporary password
        String temporaryPassword =
                credentialGeneratorService
                        .generateTemporaryPassword();

        // Local testing
        System.out.println("========================================");
        System.out.println("TEMPORARY USER CREDENTIALS");
        System.out.println("Username: " + username);
        System.out.println(
                "Temporary Password: " + temporaryPassword
        );
        System.out.println("========================================");

        user.setUsername(username);

        // Store BCrypt hashed password
        user.setPassword(
                passwordEncoder.encode(
                        temporaryPassword
                )
        );

        user.setStatus(UserStatus.APPROVED);

        // First login password reset required
        user.setFirstLogin(true);

        // User becomes active only after password reset
        user.setActive(false);

        user.setApprovedAt(LocalDateTime.now());

        userRepository.save(user);

        String fullName =
                (user.getFirstName() + " " + user.getLastName())
                        .trim();

        // Send credentials by email
        emailService.sendApprovalCredentials(
                user.getEmail(),
                fullName,
                username,
                temporaryPassword
        );

        return new MessageResponse(
                "User approved. Login credentials have been emailed to "
                        + user.getEmail() + "."
        );
    }

    // ============================================================
    // REJECT USER
    // ============================================================

    @Transactional
    public MessageResponse rejectUser(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found."
                        )
                );

        if (user.getStatus() != UserStatus.PENDING) {

            throw new BadRequestException(
                    "Only pending requests can be rejected."
            );
        }

        user.setStatus(UserStatus.REJECTED);

        userRepository.save(user);

        return new MessageResponse(
                "Registration request rejected."
        );
    }

    // ============================================================
    // REGENERATE TEMPORARY PASSWORD
    // ============================================================

    @Transactional
    public MessageResponse regenerateTemporaryPassword(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found."
                        )
                );

        if (user.getStatus() != UserStatus.APPROVED) {

            throw new BadRequestException(
                    "Only approved users can have their temporary password regenerated."
            );
        }

        String temporaryPassword =
                credentialGeneratorService
                        .generateTemporaryPassword();

        // Local testing
        System.out.println("========================================");
        System.out.println("NEW TEMPORARY USER CREDENTIALS");
        System.out.println("User ID: " + user.getId());
        System.out.println("Email: " + user.getEmail());
        System.out.println("Username: " + user.getUsername());
        System.out.println(
                "New Temporary Password: " + temporaryPassword
        );
        System.out.println("========================================");

        // Store BCrypt hash
        user.setPassword(
                passwordEncoder.encode(
                        temporaryPassword
                )
        );

        // Force password reset
        user.setFirstLogin(true);

        // Not active until password reset
        user.setActive(false);

        userRepository.save(user);

        String fullName =
                (user.getFirstName() + " " + user.getLastName())
                        .trim();

        emailService.sendApprovalCredentials(
                user.getEmail(),
                fullName,
                user.getUsername(),
                temporaryPassword
        );

        return new MessageResponse(
                "A new temporary password has been generated and sent to "
                        + user.getEmail() + "."
        );
    }

    // ============================================================
    // UPDATE USER
    // ============================================================

    @Transactional
    public UserResponse updateUser(
            Long id,
            AdminUserUpdateRequest request) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id: " + id
                        )
                );

        // Check duplicate email
        if (request.getEmail() != null) {

            userRepository.findByEmail(request.getEmail())
                    .ifPresent(existingUser -> {

                        if (!existingUser.getId().equals(id)) {

                            throw new BadRequestException(
                                    "Email is already used by another user."
                            );
                        }
                    });

            user.setEmail(request.getEmail());
        }

        if (request.getFirstName() != null) {
            user.setFirstName(request.getFirstName());
        }

        user.setMiddleName(request.getMiddleName());

        if (request.getLastName() != null) {
            user.setLastName(request.getLastName());
        }

        user.setAge(request.getAge());
        user.setGender(request.getGender());
        user.setDateOfBirth(request.getDateOfBirth());
        user.setMobileNumber(request.getMobileNumber());
        user.setAlternateContactNumber(
                request.getAlternateContactNumber()
        );

        if (request.getGovernmentIdType() != null) {

            user.setGovernmentIdType(
                    request.getGovernmentIdType()
            );
        }

        User updatedUser =
                userRepository.save(user);

        return UserResponse.from(updatedUser);
    }

    // ============================================================
    // DELETE USER
    // ============================================================

    @Transactional
    public void deleteUser(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id: " + id
                        )
                );

        userRepository.delete(user);
    }
}