package com.nanjing.tourism.repository;

import com.nanjing.tourism.entity.Street;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StreetRepository extends JpaRepository<Street, Long> {

    List<Street> findByDistrict(String district);

    @Query("SELECT s FROM Street s WHERE " +
           "LOWER(s.name) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<Street> search(@Param("q") String q);
}
