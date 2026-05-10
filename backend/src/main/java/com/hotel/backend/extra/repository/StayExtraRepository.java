package com.hotel.backend.extra.repository;

import com.hotel.backend.extra.entity.StayExtra;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface StayExtraRepository extends JpaRepository<StayExtra, Long> {

    @EntityGraph(attributePaths = {"extraItem", "stay"})
    @Query("select e from StayExtra e where e.stay.id = :stayId order by e.id asc")
    List<StayExtra> findWithItemByStayId(@Param("stayId") Long stayId);

    @EntityGraph(attributePaths = {"extraItem", "stay"})
    @Query("select e from StayExtra e where e.id = :id and e.stay.id = :stayId")
    Optional<StayExtra> findByIdAndStayId(@Param("id") Long id, @Param("stayId") Long stayId);
}
