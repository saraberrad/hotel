package com.hotel.backend.housekeeping.repository;

import com.hotel.backend.housekeeping.entity.HousekeepingTask;
import com.hotel.backend.housekeeping.entity.HousekeepingTaskStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface HousekeepingTaskRepository extends JpaRepository<HousekeepingTask, Long> {

    long countByStatus(HousekeepingTaskStatus status);

    @EntityGraph(attributePaths = {"room", "stay", "assignedTo"})
    @Query("select t from HousekeepingTask t order by t.requestedAt desc")
    List<HousekeepingTask> findAllForListing();

    @EntityGraph(attributePaths = {"room", "stay", "assignedTo"})
    @Query("select t from HousekeepingTask t where t.id = :id")
    Optional<HousekeepingTask> findGraphById(@Param("id") Long id);
}
