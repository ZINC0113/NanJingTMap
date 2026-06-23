package com.nanjing.tourism.repository;

import com.nanjing.tourism.entity.HistoryEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HistoryEventRepository extends JpaRepository<HistoryEvent, Long> {
    List<HistoryEvent> findByPeriodIdOrderById(Long periodId);
}
