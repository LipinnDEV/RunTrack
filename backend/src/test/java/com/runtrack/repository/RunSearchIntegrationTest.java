package com.runtrack.repository;

import com.runtrack.entity.Location;
import com.runtrack.entity.RouteType;
import com.runtrack.entity.Run;
import com.runtrack.entity.User;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Roda contra um MySQL local real (Flyway + validação do Hibernate + consultas dinâmicas).
 * Só executa quando RUNTRACK_TEST_DB_URL está definida; use um banco separado, como runtrack_test
 * (veja o README). Cada teste é revertido ao final.
 */
@DataJpaTest(properties = {
        "spring.datasource.url=${RUNTRACK_TEST_DB_URL}",
        "spring.datasource.username=${RUNTRACK_TEST_DB_USERNAME:root}",
        "spring.datasource.password=${RUNTRACK_TEST_DB_PASSWORD:}"
})
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@EnabledIfEnvironmentVariable(named = "RUNTRACK_TEST_DB_URL", matches = ".+")
class RunSearchIntegrationTest {

    private static final Long USER_ID = 1L;

    @Autowired
    private RunRepository runRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private LocationRepository locationRepository;

    private List<Run> seed() {
        User user = userRepository.getReferenceById(USER_ID);
        List<Location> locations = locationRepository.findByUserIdOrderByIdAsc(USER_ID);
        Location park = locations.get(0);
        Location street = locations.get(1);
        return runRepository.saveAll(List.of(
                new Run(user, park, LocalDate.parse("2026-11-02"), new BigDecimal("5.000"), 1800, RouteType.TRACK, "Treino leve"),
                new Run(user, street, LocalDate.parse("2026-11-09"), new BigDecimal("4.500"), 1650, RouteType.ASPHALT, "Corri 100% focado"),
                new Run(user, park, LocalDate.parse("2026-11-16"), new BigDecimal("7.000"), 2412, RouteType.TRACK, null)));
    }

    private Page<Run> search(Specification<Run> specification) {
        return runRepository.findAll(RunSpecifications.ofUser(USER_ID).and(specification),
                PageRequest.of(0, 10, Sort.by(Sort.Direction.DESC, "runDate")));
    }

    @Test
    void filtraPorNomeDoLocalSemDiferenciarMaiusculas() {
        seed();

        Page<Run> page = search(RunSpecifications.matchingText("PARQUE"));

        assertThat(page.getContent()).extracting(run -> run.getRunDate().toString())
                .containsExactly("2026-11-16", "2026-11-02");
    }

    @Test
    void caracteresCuringaDaBuscaSaoTratadosComoTexto() {
        seed();

        assertThat(search(RunSpecifications.matchingText("100%")).getTotalElements()).isEqualTo(1);
        assertThat(search(RunSpecifications.matchingText("%")).getTotalElements()).isEqualTo(1);
        assertThat(search(RunSpecifications.matchingText("_")).getTotalElements()).isZero();
    }

    @Test
    void filtraPorPeriodoELocal() {
        List<Run> runs = seed();
        Long parkId = runs.get(0).getLocation().getId();

        Page<Run> page = search(RunSpecifications.onOrAfter(LocalDate.parse("2026-11-05"))
                .and(RunSpecifications.atLocation(parkId)));

        assertThat(page.getContent()).hasSize(1);
        assertThat(page.getContent().get(0).getDistanceKm()).isEqualByComparingTo("7");
    }

    @Test
    void paginaEOrdenaPorDataDecrescente() {
        seed();

        Page<Run> page = runRepository.findAll(RunSpecifications.ofUser(USER_ID),
                PageRequest.of(0, 2, Sort.by(Sort.Direction.DESC, "runDate")));

        assertThat(page.getTotalElements()).isEqualTo(3);
        assertThat(page.getTotalPages()).isEqualTo(2);
        assertThat(page.getContent().get(0).getRunDate()).isEqualTo(LocalDate.parse("2026-11-16"));
    }

    @Test
    void periodoDoCalendarioTrazSomenteOsDiasPedidos() {
        seed();

        List<Run> runs = runRepository.findByUserIdAndRunDateBetweenOrderByRunDateAscIdAsc(
                USER_ID, LocalDate.parse("2026-11-09"), LocalDate.parse("2026-11-15"));

        assertThat(runs).hasSize(1);
        assertThat(runs.get(0).getLocation().getName()).isEqualTo("Rua");
    }
}
