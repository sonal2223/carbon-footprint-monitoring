package com.carbontrack.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Admin is the super user of the application.
 * Per the requirements document, admin registration through
 * the application is NOT allowed - rows in this table are
 * only ever created from the backend (see {@code AdminSeeder}).
 */
@Entity
@Table(name = "admins")
@Getter
@Setter
@NoArgsConstructor
public class Admin {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 60)
    private String username;

    @Column(nullable = false, unique = true, length = 120)
    private String email;

    /** BCrypt-hashed. */
    @Column(nullable = false)
    private String password;
}
