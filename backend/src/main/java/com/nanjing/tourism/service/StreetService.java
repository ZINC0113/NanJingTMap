package com.nanjing.tourism.service;

import com.nanjing.tourism.dto.response.StreetResponse;
import com.nanjing.tourism.entity.*;
import com.nanjing.tourism.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StreetService {

    private final StreetRepository streetRepository;
    private final StreetHistoryRepository historyRepository;
    private final HistoryEventRepository eventRepository;
    private final AttractionRepository attractionRepository;
    private final RestaurantRepository restaurantRepository;

    public List<StreetResponse> list(String search, String district) {
        List<Street> streets;
        if (search != null && !search.isBlank()) {
            streets = streetRepository.search(search.trim());
        } else if (district != null && !district.isBlank()) {
            streets = streetRepository.findByDistrict(district);
        } else {
            streets = streetRepository.findAll();
        }
        return streets.stream().map(this::enrich).toList();
    }

    public StreetResponse getById(Long id) {
        Street s = streetRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("街道不存在"));
        return enrich(s);
    }

    private StreetResponse enrich(Street s) {
        StreetResponse resp = StreetResponse.from(s);

        List<StreetHistory> periods = historyRepository
                .findByStreetIdOrderBySortOrder(s.getId());
        resp.setHistory(periods.stream().map(p -> {
            List<HistoryEvent> events = eventRepository.findByPeriodIdOrderById(p.getId());
            return StreetResponse.HistoryPeriodResponse.builder()
                    .id(p.getId()).era(p.getEra())
                    .startYear(p.getStartYear()).endYear(p.getEndYear())
                    .summary(p.getSummary())
                    .events(events.stream().map(e ->
                            StreetResponse.EventInfo.builder()
                                    .id(e.getId()).yearLabel(e.getYearLabel())
                                    .title(e.getTitle()).description(e.getDescription())
                                    .image(e.getImage()).build()
                    ).toList())
                    .build();
        }).toList());

        List<StreetResponse.LandmarkInfo> landmarks = new ArrayList<>();
        attractionRepository.findByDistrict(s.getDistrict()).forEach(a ->
                landmarks.add(StreetResponse.LandmarkInfo.builder()
                        .targetType("attraction").targetId(a.getId())
                        .name(a.getName()).build()));
        restaurantRepository.findByDistrict(s.getDistrict()).forEach(r ->
                landmarks.add(StreetResponse.LandmarkInfo.builder()
                        .targetType("restaurant").targetId(r.getId())
                        .name(r.getName()).build()));
        resp.setLandmarks(landmarks);

        return resp;
    }
}
