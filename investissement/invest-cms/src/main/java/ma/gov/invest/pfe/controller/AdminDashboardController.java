package ma.gov.invest.pfe.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;
import ma.gov.invest.pfe.dto.DashboardOverviewDto;
import ma.gov.invest.pfe.service.DashboardService;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminDashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/dashboard-overview")
    @PreAuthorize("hasRole('ADMIN')")
    public DashboardOverviewDto overview() {
        return dashboardService.overview();
    }
}
