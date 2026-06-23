package com.nanjing.tourism.controller;

import com.nanjing.tourism.dto.response.ApiResponse;
import com.nanjing.tourism.dto.response.AttractionResponse;
import com.nanjing.tourism.service.AttractionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attractions")
@RequiredArgsConstructor
public class AttractionController {

    private final AttractionService attractionService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<AttractionResponse>>> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String district) {
        return ResponseEntity.ok(ApiResponse.ok(attractionService.list(search, category, district)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AttractionResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(attractionService.getById(id)));
    }
}
