package com.carbontrack.entity;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Embeddable address block - mirrors the "Address Details"
 * section of the Milestone 1 requirements document exactly:
 * House/Flat Number, Street, Area, Landmark, City, State,
 * Country, PIN Code.
 */
@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Address {

    private String houseNumber;
    private String street;
    private String area;
    private String landmark;
    private String city;
    private String state;
    private String country;
    private String pinCode;
}
