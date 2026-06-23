package com.nanjing.tourism.repository;

import com.nanjing.tourism.entity.RestaurantSource;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RestaurantSourceRepository extends JpaRepository<RestaurantSource, Long> {
    List<RestaurantSource> findByRestaurantId(Long restaurantId);
}
