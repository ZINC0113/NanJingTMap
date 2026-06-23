package com.nanjing.tourism.controller;

import com.nanjing.tourism.dto.response.ApiResponse;
import com.nanjing.tourism.dto.response.StreetResponse;
import com.nanjing.tourism.service.StreetService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/streets")
@RequiredArgsConstructor
public class StreetController {

    private final StreetService streetService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<StreetResponse>>> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String district) {
        return ResponseEntity.ok(ApiResponse.ok(streetService.list(search, district)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<StreetResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(streetService.getById(id)));
    }
}
