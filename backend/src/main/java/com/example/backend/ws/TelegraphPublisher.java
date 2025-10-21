package com.example.backend.ws;

import com.example.backend.model.Telegraph;
import com.example.backend.service.TelegraphService;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.*;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@EnableScheduling
public class TelegraphPublisher {

    private final SimpMessagingTemplate template;
    private final TelegraphService service;

    public TelegraphPublisher(SimpMessagingTemplate template, TelegraphService service) {
        this.template = template;
        this.service = service;
    }

    @Scheduled(fixedRate = 2000)
    public void broadcast() {
        List<Telegraph> latest = service.getRecentTelegraphs(10);
        template.convertAndSend("/topic/telegraph", latest);
    }
}