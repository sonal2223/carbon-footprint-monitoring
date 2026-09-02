package com.carbontrack.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Registered application user.
 *
 * Field set follows the Milestone 1 Requirements Document
 * "User Registration Module" section exactly:
 *  - Personal Details: First/Middle/Last Name, Age, Gender,
 *    Date of Birth, Mobile Number, Alternate Contact Number,
 *    Email ID.
 *  - Address Details: embedded {@link Address}.
 *  - Government ID: type + uploaded document.
 *
 * Work Experience / Habits / other unrelated fields are
 * intentionally NOT collected, per the document's "Note".
 */
@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ---------------- Personal Details ----------------

    @Column(nullable = false, length = 60)
    private String firstName;

    @Column(length = 60)
    private String middleName;

    @Column(nullable = false, length = 60)
    private String lastName;

    private Integer age;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private Gender gender;

    private LocalDate dateOfBirth;

    @Column(nullable = false, length = 15)
    private String mobileNumber;

    @Column(length = 15)
    private String alternateContactNumber;

    @Column(nullable = false, unique = true, length = 120)
    private String email;

    /** BCrypt-hashed. Never stored or returned in plain text. */
    @Column(nullable = false)
    private String password;

    // ---------------- Address Details ----------------

    @Embedded
    private Address address;

    // ---------------- Government ID ----------------

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private GovernmentIdType governmentIdType;

    /** Stored file name / relative path of the uploaded ID document. */
    @Column(nullable = false)
    private String documentPath;

    // ---------------- Workflow / account state ----------------

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private UserStatus status = UserStatus.PENDING;

    /** System-generated on approval, sent to the user by email. */
    @Column(unique = true, length = 60)
    private String username;

    /** True until the user completes the mandatory first-login password reset. */
    @Column(nullable = false)
    private boolean firstLogin = true;

    /**
     * "Active" per the Admin Dashboard = approved AND has
     * completed the first-time password reset (i.e. actually
     * started using the application), as distinct from merely
     * "Approved".
     */
    @Column(nullable = false)
    private boolean active = false;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime approvedAt;

    private LocalDateTime updatedAt;

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}




