package ma.gov.micepp.ims.admin.controller;

import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse;
import ma.gov.micepp.ims.admin.service.AdminDashboardService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('ADMIN')")
public class AdminDashboardController {

    private final AdminDashboardService adminDashboardService;

    public AdminDashboardController(AdminDashboardService adminDashboardService) {
        this.adminDashboardService = adminDashboardService;
    }

    @GetMapping("/dashboard-overview")
    public DashboardOverviewResponse dashboardOverview() {
        return adminDashboardService.dashboardOverview();
    }
}
