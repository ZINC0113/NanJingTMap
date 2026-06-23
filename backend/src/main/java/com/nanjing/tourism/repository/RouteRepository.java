package com.nanjing.tourism.repository;

import com.nanjing.tourism.entity.Route;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RouteRepository extends JpaRepository<Route, Long> {

    @Query("SELECT r FROM Route r WHERE " +
           "LOWER(r.name) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(r.description) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(r.tags) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<Route> search(@Param("q") String q);
}
