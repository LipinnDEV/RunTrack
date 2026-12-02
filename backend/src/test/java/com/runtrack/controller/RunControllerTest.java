package com.runtrack.controller;

import com.runtrack.dto.LocationResponse;
import com.runtrack.dto.RunResponse;
import com.runtrack.entity.RouteType;
import com.runtrack.exception.ResourceNotFoundException;
import com.runtrack.service.RunService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

import static org.hamcrest.Matchers.endsWith;
import static org.hamcrest.Matchers.hasItems;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(RunController.class)
class RunControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private RunService runService;

    private static String body(String distanceKm, String locationId) {
        return """
                {"date":"%s","locationId":%s,"distanceKm":%s,"durationSeconds":1800,"routeType":"ASPHALT","notes":"Treino leve"}
                """.formatted(LocalDate.now().minusDays(1), locationId, distanceKm);
    }

    @Test
    void criaCorridaValidaRetorna201ComLocation() throws Exception {
        RunResponse created = new RunResponse(42L, LocalDate.now().minusDays(1),
                new LocationResponse(1L, "Parque Ramiro Ruediger"), new BigDecimal("5.000"), 1800, 360,
                RouteType.ASPHALT, "Treino leve", Instant.now(), Instant.now());
        when(runService.create(any())).thenReturn(created);

        mockMvc.perform(post("/api/runs").contentType(MediaType.APPLICATION_JSON).content(body("5", "1")))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", endsWith("/api/runs/42")))
                .andExpect(jsonPath("$.id").value(42))
                .andExpect(jsonPath("$.paceSecondsPerKm").value(360));
    }

    @Test
    void corpoInvalidoRetorna400ComErrosPorCampo() throws Exception {
        mockMvc.perform(post("/api/runs").contentType(MediaType.APPLICATION_JSON).content(body("0", "null")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[*].field", hasItems("distanceKm", "locationId")));

        verifyNoInteractions(runService);
    }

    @Test
    void corridaInexistenteRetorna404() throws Exception {
        when(runService.get(999L)).thenThrow(new ResourceNotFoundException("Corrida nao encontrada"));

        mockMvc.perform(get("/api/runs/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }
}
