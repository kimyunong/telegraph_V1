package com.example.backend.Controller;

import com.example.backend.model.Telegraph;
import com.example.backend.service.TelegraphService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class TelegraphController {

    private final TelegraphService service;

    public TelegraphController(TelegraphService service) {
        this.service = service;
    }

    @GetMapping("/api/telegraph")
    public List<Telegraph> getTelegraphs(@RequestParam(defaultValue = "10") int limit) {
        return service.getRecentTelegraphs(limit);
    }
}