package com.runtrack.controller;

import com.runtrack.dto.RunResponse;
import com.runtrack.service.RunService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/calendar")
public class CalendarController {

    private final RunService runService;

    public CalendarController(RunService runService) {
        this.runService = runService;
    }

    @GetMapping
    public List<RunResponse> month(@RequestParam int year, @RequestParam int month) {
        return runService.listMonth(year, month);
    }
}
