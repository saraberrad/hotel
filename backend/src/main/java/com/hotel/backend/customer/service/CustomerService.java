package com.hotel.backend.customer.service;

import com.hotel.backend.booking.mapper.BookingMapper;
import com.hotel.backend.booking.repository.BookingRepository;
import com.hotel.backend.customer.dto.CustomerActivityResponse;
import com.hotel.backend.customer.dto.CustomerCreateRequest;
import com.hotel.backend.customer.dto.CustomerResponse;
import com.hotel.backend.customer.dto.CustomerUpdateRequest;
import com.hotel.backend.customer.entity.Customer;
import com.hotel.backend.customer.mapper.CustomerMapper;
import com.hotel.backend.customer.repository.CustomerRepository;
import com.hotel.backend.stay.mapper.StayMapper;
import com.hotel.backend.stay.repository.StayRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final CustomerMapper customerMapper;
    private final BookingRepository bookingRepository;
    private final StayRepository stayRepository;
    private final BookingMapper bookingMapper;
    private final StayMapper stayMapper;

    @Transactional(readOnly = true)
    public List<CustomerResponse> list() {
        return customerRepository.findAll().stream().map(customerMapper::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public CustomerResponse get(Long id) {
        Customer c = customerRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found"));
        return customerMapper.toResponse(c);
    }

    @Transactional(readOnly = true)
    public CustomerActivityResponse getActivity(Long customerId) {
        customerRepository.findById(customerId)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found"));
        var reservations = bookingRepository.findByCustomer_IdOrderByCheckInDateDesc(customerId).stream()
                .map(bookingMapper::toResponse)
                .toList();
        var sejours = stayRepository.findActivityForCustomer(customerId).stream()
                .map(stayMapper::toResponse)
                .toList();
        return new CustomerActivityResponse(reservations, sejours);
    }

    @Transactional
    public CustomerResponse create(CustomerCreateRequest req) {
        Customer c = new Customer();
        apply(c, req.firstName(), req.lastName(), req.email(), req.phone(),
                req.addressLine(), req.city(), req.country(), req.identityDocument());
        return customerMapper.toResponse(customerRepository.save(c));
    }

    @Transactional
    public CustomerResponse update(Long id, CustomerUpdateRequest req) {
        Customer c = customerRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found"));
        apply(c, req.firstName(), req.lastName(), req.email(), req.phone(),
                req.addressLine(), req.city(), req.country(), req.identityDocument());
        return customerMapper.toResponse(customerRepository.save(c));
    }

    private void apply(Customer c, String firstName, String lastName, String email, String phone,
                       String addressLine, String city, String country, String identityDocument) {
        c.setFirstName(firstName.trim());
        c.setLastName(lastName.trim());
        c.setEmail(email == null || email.isBlank() ? null : email.trim());
        c.setPhone(phone == null || phone.isBlank() ? null : phone.trim());
        c.setAddressLine(addressLine);
        c.setCity(city);
        c.setCountry(country);
        c.setIdentityDocument(identityDocument);
    }
}
