package com.nanjing.tourism.service;

import com.nanjing.tourism.dto.response.AttractionResponse;
import com.nanjing.tourism.entity.Attraction;
import com.nanjing.tourism.repository.AttractionRepository;
import com.nanjing.tourism.repository.BookmarkRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AttractionService {

    private final AttractionRepository attractionRepository;
    private final BookmarkRepository bookmarkRepository;

    public List<AttractionResponse> list(String search, String category, String district) {
        List<Attraction> attractions;
        if (search != null && !search.isBlank()) {
            attractions = attractionRepository.search(search.trim());
        } else if (category != null && !category.isBlank() && district != null && !district.isBlank()) {
            attractions = attractionRepository.findByDistrictAndCategory(
                    district, Attraction.Category.valueOf(category));
        } else if (category != null && !category.isBlank()) {
            attractions = attractionRepository.findByCategory(
                    Attraction.Category.valueOf(category));
        } else if (district != null && !district.isBlank()) {
            attractions = attractionRepository.findByDistrict(district);
        } else {
            attractions = attractionRepository.findAll();
        }
        return attractions.stream().map(a -> {
            AttractionResponse r = AttractionResponse.from(a);
            r.setCheckinCount(bookmarkRepository
                    .countByTargetTypeAndTargetIdAndType("attraction", a.getId(), "been_there"));
            r.setWantToGoCount(bookmarkRepository
                    .countByTargetTypeAndTargetIdAndType("attraction", a.getId(), "want_to_go"));
            return r;
        }).toList();
    }

    public AttractionResponse getById(Long id) {
        Attraction a = attractionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("景点不存在"));
        AttractionResponse r = AttractionResponse.from(a);
        r.setCheckinCount(bookmarkRepository
                .countByTargetTypeAndTargetIdAndType("attraction", a.getId(), "been_there"));
        r.setWantToGoCount(bookmarkRepository
                .countByTargetTypeAndTargetIdAndType("attraction", a.getId(), "want_to_go"));
        return r;
    }
}
