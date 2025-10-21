package com.example.backend.service;

import com.example.backend.model.Telegraph;
import com.example.backend.repository.TelegraphRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TelegraphService {

    private final TelegraphRepository repository;

    public TelegraphService(TelegraphRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<Telegraph> getRecentTelegraphs(int limit) {
        var pageable = PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "id.saveTime"));
        return repository.findAll(pageable).getContent();
    }
}