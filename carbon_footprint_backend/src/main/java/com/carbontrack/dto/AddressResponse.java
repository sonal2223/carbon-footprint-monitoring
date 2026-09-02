package com.carbontrack.dto;

import com.carbontrack.entity.Address;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AddressResponse {
    private String houseNumber;
    private String street;
    private String area;
    private String landmark;
    private String city;
    private String state;
    private String country;
    private String pinCode;

    public static AddressResponse from(Address address) {
        if (address == null) return null;
        return new AddressResponse(
                address.getHouseNumber(),
                address.getStreet(),
                address.getArea(),
                address.getLandmark(),
                address.getCity(),
                address.getState(),
                address.getCountry(),
                address.getPinCode()
        );
    }
}
