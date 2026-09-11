package ma.gov.micepp.ims.health.controller;

import java.util.HashMap;
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.core.env.Environment;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final Environment environment;
    private final DataSource dataSource;

    public HealthController(Environment environment, DataSource dataSource) {
        this.environment = environment;
        this.dataSource = dataSource;
    }

    @GetMapping
    public Map<String, Object> health() {
        Map<String, Object> payload = new HashMap<>();
        payload.put("status", "ok");
        if (java.util.Arrays.asList(environment.getActiveProfiles()).contains("dev")) {
            try (var connection = dataSource.getConnection()) {
                var meta = connection.getMetaData();
                payload.put(
                        "db",
                        Map.of(
                                "host",
                                meta.getURL(),
                                "database",
                                connection.getCatalog() == null ? "" : connection.getCatalog()));
            } catch (Exception ex) {
                payload.put("db", Map.of("parse_error", true));
            }
        }
        return payload;
    }
}
