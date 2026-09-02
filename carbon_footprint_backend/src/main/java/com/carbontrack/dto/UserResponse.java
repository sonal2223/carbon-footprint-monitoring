package com.carbontrack.dto;

import com.carbontrack.entity.User;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String firstName;
    private String middleName;
    private String lastName;
    private Integer age;
    private String gender;
    private LocalDate dateOfBirth;
    private String mobileNumber;
    private String alternateContactNumber;
    private String email;
    private AddressResponse address;
    private String governmentIdType;
    private String documentPath;
    private String documentUrl;
    private String status;
    private String username;
    private boolean active;
    private LocalDateTime createdAt;

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getFirstName(),
                user.getMiddleName(),
                user.getLastName(),
                user.getAge(),
                user.getGender() != null ? user.getGender().name() : null,
                user.getDateOfBirth(),
                user.getMobileNumber(),
                user.getAlternateContactNumber(),
                user.getEmail(),
                AddressResponse.from(user.getAddress()),
                user.getGovernmentIdType() != null ? user.getGovernmentIdType().name() : null,
                user.getDocumentPath(),
                user.getDocumentPath() != null ? "/uploads/" + user.getDocumentPath() : null,
                user.getStatus().name(),
                user.getUsername(),
                user.isActive(),
                user.getCreatedAt()
        );
    }
}
