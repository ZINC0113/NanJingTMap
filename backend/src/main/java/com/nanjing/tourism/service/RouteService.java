package com.nanjing.tourism.service;

import com.nanjing.tourism.dto.response.RouteResponse;
import com.nanjing.tourism.entity.Route;
import com.nanjing.tourism.entity.RouteWaypoint;
import com.nanjing.tourism.repository.AttractionRepository;
import com.nanjing.tourism.repository.RestaurantRepository;
import com.nanjing.tourism.repository.RouteRepository;
import com.nanjing.tourism.repository.RouteWaypointRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RouteService {

    private final RouteRepository routeRepository;
    private final RouteWaypointRepository waypointRepository;
    private final AttractionRepository attractionRepository;
    private final RestaurantRepository restaurantRepository;

    public List<RouteResponse> list(String search) {
        List<Route> routes = (search != null && !search.isBlank())
                ? routeRepository.search(search.trim())
                : routeRepository.findAll();
        return routes.stream().map(this::enrich).toList();
    }

    public RouteResponse getById(Long id) {
        Route r = routeRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("路线不存在"));
        return enrich(r);
    }

    private RouteResponse enrich(Route r) {
        RouteResponse resp = RouteResponse.from(r);
        List<RouteWaypoint> waypoints = waypointRepository
                .findByRouteIdOrderBySortOrder(r.getId());
        List<RouteResponse.WaypointInfo> infos = new ArrayList<>();
        for (RouteWaypoint wp : waypoints) {
            RouteResponse.WaypointInfo info = RouteResponse.WaypointInfo.builder()
                    .targetType(wp.getTargetType())
                    .targetId(wp.getTargetId())
                    .sortOrder(wp.getSortOrder())
                    .build();
            if ("attraction".equals(wp.getTargetType())) {
                attractionRepository.findById(wp.getTargetId()).ifPresent(a -> {
                    info.setName(a.getName());
                    info.setCategory(a.getCategory().name());
                    info.setLng(a.getLng());
                    info.setLat(a.getLat());
                    info.setRating(a.getRatingAvg());
                });
            } else if ("restaurant".equals(wp.getTargetType())) {
                restaurantRepository.findById(wp.getTargetId()).ifPresent(rest -> {
                    info.setName(rest.getName());
                    info.setCategory(rest.getCategory().name());
                    info.setLng(rest.getLng());
                    info.setLat(rest.getLat());
                    info.setRating(rest.getRatingAvg());
                });
            }
            infos.add(info);
        }
        resp.setWaypoints(infos);
        return resp;
    }
}
