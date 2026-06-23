package com.nanjing.tourism.controller;

import com.nanjing.tourism.dto.request.ImportPoiRequest;
import com.nanjing.tourism.dto.response.ApiResponse;
import com.nanjing.tourism.entity.Attraction;
import com.nanjing.tourism.entity.Restaurant;
import com.nanjing.tourism.entity.Street;
import com.nanjing.tourism.entity.User;
import com.nanjing.tourism.repository.*;
import com.nanjing.tourism.service.AmapService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AttractionRepository attractionRepository;
    private final RestaurantRepository restaurantRepository;
    private final StreetRepository streetRepository;
    private final ReviewRepository reviewRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final AmapService amapService;

    // === Attractions ===
    @PostMapping("/attractions")
    public ResponseEntity<ApiResponse<Attraction>> createAttraction(
            @RequestBody Attraction attraction) {
        return ResponseEntity.ok(ApiResponse.ok(attractionRepository.save(attraction)));
    }

    @PutMapping("/attractions/{id}")
    public ResponseEntity<ApiResponse<Attraction>> updateAttraction(
            @PathVariable Long id, @RequestBody Attraction updated) {
        Attraction a = attractionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("景点不存在"));
        a.setName(updated.getName());
        a.setNameEn(updated.getNameEn());
        a.setCategory(updated.getCategory());
        a.setLng(updated.getLng());
        a.setLat(updated.getLat());
        a.setAddress(updated.getAddress());
        a.setDistrict(updated.getDistrict());
        a.setDescription(updated.getDescription());
        a.setDetail(updated.getDetail());
        a.setImages(updated.getImages());
        a.setTicketPrice(updated.getTicketPrice());
        a.setOpeningHours(updated.getOpeningHours());
        a.setBestSeason(updated.getBestSeason());
        a.setTags(updated.getTags());
        a.setSource(updated.getSource());
        return ResponseEntity.ok(ApiResponse.ok(attractionRepository.save(a)));
    }

    @DeleteMapping("/attractions/{id}")
    public ResponseEntity<ApiResponse<?>> deleteAttraction(@PathVariable Long id) {
        attractionRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("删除成功", null));
    }

    // === Restaurants ===
    @PostMapping("/restaurants")
    public ResponseEntity<ApiResponse<Restaurant>> createRestaurant(
            @RequestBody Restaurant restaurant) {
        return ResponseEntity.ok(ApiResponse.ok(restaurantRepository.save(restaurant)));
    }

    @PutMapping("/restaurants/{id}")
    public ResponseEntity<ApiResponse<Restaurant>> updateRestaurant(
            @PathVariable Long id, @RequestBody Restaurant updated) {
        Restaurant r = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("美食不存在"));
        r.setName(updated.getName());
        r.setCategory(updated.getCategory());
        r.setLng(updated.getLng());
        r.setLat(updated.getLat());
        r.setAddress(updated.getAddress());
        r.setDistrict(updated.getDistrict());
        r.setDescription(updated.getDescription());
        r.setAvgPrice(updated.getAvgPrice());
        r.setOpeningHours(updated.getOpeningHours());
        r.setSignature(updated.getSignature());
        r.setImages(updated.getImages());
        r.setTags(updated.getTags());
        return ResponseEntity.ok(ApiResponse.ok(restaurantRepository.save(r)));
    }

    @DeleteMapping("/restaurants/{id}")
    public ResponseEntity<ApiResponse<?>> deleteRestaurant(@PathVariable Long id) {
        restaurantRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("删除成功", null));
    }

    // === Streets ===
    @PostMapping("/streets")
    public ResponseEntity<ApiResponse<Street>> createStreet(@RequestBody Street street) {
        return ResponseEntity.ok(ApiResponse.ok(streetRepository.save(street)));
    }

    @PutMapping("/streets/{id}")
    public ResponseEntity<ApiResponse<Street>> updateStreet(
            @PathVariable Long id, @RequestBody Street updated) {
        Street s = streetRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("街道不存在"));
        s.setName(updated.getName());
        s.setDistrict(updated.getDistrict());
        s.setType(updated.getType());
        s.setCenterLng(updated.getCenterLng());
        s.setCenterLat(updated.getCenterLat());
        s.setBoundaryJson(updated.getBoundaryJson());
        s.setArea(updated.getArea());
        s.setPopulation(updated.getPopulation());
        s.setImage(updated.getImage());
        s.setSource(updated.getSource());
        return ResponseEntity.ok(ApiResponse.ok(streetRepository.save(s)));
    }

    @DeleteMapping("/streets/{id}")
    public ResponseEntity<ApiResponse<?>> deleteStreet(@PathVariable Long id) {
        streetRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("删除成功", null));
    }

    // === Reviews ===
    @DeleteMapping("/reviews/{id}")
    public ResponseEntity<ApiResponse<?>> deleteReview(@PathVariable Long id) {
        reviewRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("删除成功", null));
    }

    // === Posts ===
    @DeleteMapping("/posts/{id}")
    public ResponseEntity<ApiResponse<?>> deletePost(@PathVariable Long id) {
        postRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("删除成功", null));
    }

    // === Users ===
    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<User>>> listUsers() {
        return ResponseEntity.ok(ApiResponse.ok(userRepository.findAll()));
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<ApiResponse<User>> toggleUserStatus(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("用户不存在"));
        user.setStatus(user.getStatus() == User.Status.ACTIVE
                ? User.Status.BANNED : User.Status.ACTIVE);
        return ResponseEntity.ok(ApiResponse.ok(userRepository.save(user)));
    }

    // === POI Import ===
    @PostMapping("/import-poi")
    public ResponseEntity<ApiResponse<Map<String, Object>>> importPoi(
            @RequestBody ImportPoiRequest req) {
        int count;
        if ("restaurant".equals(req.getType())) {
            count = amapService.importRestaurants(req.getKeyword());
        } else {
            count = amapService.importAttractions(req.getKeyword(), req.getDistrict());
        }
        Map<String, Object> result = new java.util.HashMap<>();
        result.put("imported", count);
        result.put("keyword", req.getKeyword());
        result.put("type", req.getType());
        return ResponseEntity.ok(ApiResponse.ok(result));
    }
}
