package ma.gov.invest.pfe.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;
import ma.gov.invest.pfe.dto.CatalogDashboardStatsDto;
import ma.gov.invest.pfe.service.CatalogDashboardStatsService;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class CatalogDashboardController {

    private final CatalogDashboardStatsService catalogDashboardStatsService;

    @GetMapping("/dashboard-stats")
    @PreAuthorize("hasRole('ADMIN')")
    public CatalogDashboardStatsDto stats() {
        return catalogDashboardStatsService.stats();
    }
}
