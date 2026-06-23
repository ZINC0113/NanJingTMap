package com.nanjing.tourism.repository;

import com.nanjing.tourism.entity.Attraction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AttractionRepository extends JpaRepository<Attraction, Long> {

    List<Attraction> findByDistrict(String district);

    List<Attraction> findByCategory(Attraction.Category category);

    List<Attraction> findByDistrictAndCategory(String district, Attraction.Category category);

    @Query("SELECT a FROM Attraction a WHERE " +
           "LOWER(a.name) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(a.description) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(a.address) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(a.tags) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<Attraction> search(@Param("q") String q);

    boolean existsByName(String name);
}
