package com.nanjing.tourism.controller;

import com.nanjing.tourism.dto.response.ApiResponse;
import com.nanjing.tourism.dto.response.RouteResponse;
import com.nanjing.tourism.service.RouteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/routes")
@RequiredArgsConstructor
public class RouteController {

    private final RouteService routeService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<RouteResponse>>> list(
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(ApiResponse.ok(routeService.list(search)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RouteResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(routeService.getById(id)));
    }
}
