package com.runtrack.controller;

import com.runtrack.dto.PreferencesRequest;
import com.runtrack.dto.PreferencesResponse;
import com.runtrack.service.PreferencesService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/preferences")
public class PreferencesController {

    private final PreferencesService preferencesService;

    public PreferencesController(PreferencesService preferencesService) {
        this.preferencesService = preferencesService;
    }

    @GetMapping
    public PreferencesResponse get() {
        return preferencesService.get();
    }

    @PutMapping
    public PreferencesResponse update(@Valid @RequestBody PreferencesRequest request) {
        return preferencesService.update(request);
    }
}
