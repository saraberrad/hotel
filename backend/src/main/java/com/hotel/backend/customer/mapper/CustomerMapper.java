package com.hotel.backend.customer.mapper;

import com.hotel.backend.customer.dto.CustomerResponse;
import com.hotel.backend.customer.entity.Customer;
import org.springframework.stereotype.Component;

@Component
public class CustomerMapper {

    public CustomerResponse toResponse(Customer c) {
        return new CustomerResponse(
                c.getId(),
                c.getFirstName(),
                c.getLastName(),
                c.getEmail(),
                c.getPhone(),
                c.getAddressLine(),
                c.getCity(),
                c.getCountry(),
                c.getIdentityDocument()
        );
    }
}
