package com.nanjing.tourism.service;

import com.nanjing.tourism.dto.response.RestaurantResponse;
import com.nanjing.tourism.entity.Restaurant;
import com.nanjing.tourism.entity.RestaurantSource;
import com.nanjing.tourism.repository.BookmarkRepository;
import com.nanjing.tourism.repository.RestaurantRepository;
import com.nanjing.tourism.repository.RestaurantSourceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RestaurantService {

    private final RestaurantRepository restaurantRepository;
    private final RestaurantSourceRepository sourceRepository;
    private final BookmarkRepository bookmarkRepository;

    public List<RestaurantResponse> list(String search, String category, String district) {
        List<Restaurant> restaurants;
        if (search != null && !search.isBlank()) {
            restaurants = restaurantRepository.search(search.trim());
        } else if (category != null && !category.isBlank() && district != null && !district.isBlank()) {
            restaurants = restaurantRepository.findByDistrictAndCategory(
                    district, Restaurant.Category.valueOf(category));
        } else if (category != null && !category.isBlank()) {
            restaurants = restaurantRepository.findByCategory(
                    Restaurant.Category.valueOf(category));
        } else if (district != null && !district.isBlank()) {
            restaurants = restaurantRepository.findByDistrict(district);
        } else {
            restaurants = restaurantRepository.findAll();
        }
        return restaurants.stream().map(this::enrich).toList();
    }

    public RestaurantResponse getById(Long id) {
        Restaurant r = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("美食不存在"));
        return enrich(r);
    }

    private RestaurantResponse enrich(Restaurant r) {
        RestaurantResponse resp = RestaurantResponse.from(r);
        List<RestaurantSource> sources = sourceRepository.findByRestaurantId(r.getId());
        resp.setSources(sources.stream().map(s ->
                RestaurantResponse.SourceInfo.builder()
                        .platform(s.getPlatform())
                        .url(s.getUrl())
                        .platformRating(s.getPlatformRating())
                        .hotNote(s.getHotNote())
                        .hotNoteLikes(s.getHotNoteLikes())
                        .build()
        ).toList());
        resp.setCheckinCount(bookmarkRepository
                .countByTargetTypeAndTargetIdAndType("restaurant", r.getId(), "been_there"));
        resp.setWantToGoCount(bookmarkRepository
                .countByTargetTypeAndTargetIdAndType("restaurant", r.getId(), "want_to_go"));
        return resp;
    }
}
