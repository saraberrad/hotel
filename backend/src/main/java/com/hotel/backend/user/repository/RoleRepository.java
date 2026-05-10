package com.hotel.backend.user.repository;

import com.hotel.backend.user.entity.Role;
import com.hotel.backend.user.entity.RoleName;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, Long> {
    Optional<Role> findByName(RoleName name);
}
