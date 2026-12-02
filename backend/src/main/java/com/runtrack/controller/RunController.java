package com.runtrack.controller;

import com.runtrack.dto.PageResponse;
import com.runtrack.dto.RunRequest;
import com.runtrack.dto.RunResponse;
import com.runtrack.dto.RunSearchCriteria;
import com.runtrack.service.RunService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/runs")
public class RunController {

    private final RunService runService;

    public RunController(RunService runService) {
        this.runService = runService;
    }

    @GetMapping
    public PageResponse<RunResponse> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long locationId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "desc") String direction,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return runService.search(new RunSearchCriteria(search, locationId, from, to,
                "asc".equalsIgnoreCase(direction), page, size));
    }

    @GetMapping("/{id}")
    public RunResponse get(@PathVariable Long id) {
        return runService.get(id);
    }

    @PostMapping
    public ResponseEntity<RunResponse> create(@Valid @RequestBody RunRequest request,
                                              UriComponentsBuilder uriBuilder) {
        RunResponse created = runService.create(request);
        URI location = uriBuilder.path("/api/runs/{id}").buildAndExpand(created.id()).toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PutMapping("/{id}")
    public RunResponse update(@PathVariable Long id, @Valid @RequestBody RunRequest request) {
        return runService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        runService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
