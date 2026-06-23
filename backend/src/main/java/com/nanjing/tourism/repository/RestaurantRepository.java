package com.nanjing.tourism.repository;

import com.nanjing.tourism.entity.Restaurant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RestaurantRepository extends JpaRepository<Restaurant, Long> {

    List<Restaurant> findByDistrict(String district);

    List<Restaurant> findByCategory(Restaurant.Category category);

    List<Restaurant> findByDistrictAndCategory(String district, Restaurant.Category category);

    @Query("SELECT r FROM Restaurant r WHERE " +
           "LOWER(r.name) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(r.description) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(r.address) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(r.signature) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(r.tags) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<Restaurant> search(@Param("q") String q);

    boolean existsByName(String name);
}
