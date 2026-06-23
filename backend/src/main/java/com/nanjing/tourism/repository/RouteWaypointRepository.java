package com.nanjing.tourism.repository;

import com.nanjing.tourism.entity.RouteWaypoint;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RouteWaypointRepository extends JpaRepository<RouteWaypoint, Long> {
    List<RouteWaypoint> findByRouteIdOrderBySortOrder(Long routeId);
}
