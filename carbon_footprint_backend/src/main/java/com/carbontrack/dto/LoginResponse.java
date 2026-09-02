package com.carbontrack.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class LoginResponse {
    private String accessToken;
    private String role;
    private Long id;
    private String name;
    private String email;
    private boolean firstLogin;
}

