package com.nanjing.tourism.repository;

import com.nanjing.tourism.entity.StreetHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StreetHistoryRepository extends JpaRepository<StreetHistory, Long> {
    List<StreetHistory> findByStreetIdOrderBySortOrder(Long streetId);
}
