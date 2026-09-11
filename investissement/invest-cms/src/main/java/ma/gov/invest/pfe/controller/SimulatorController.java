package ma.gov.invest.pfe.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;
import ma.gov.invest.pfe.service.SimulateurService;

@RestController
@RequiredArgsConstructor
public class SimulatorController {

    private final SimulateurService simulateurService;

    @GetMapping("/api/data")
    public Map<String, Object> charteData() {
        return simulateurService.charteData();
    }

    @PostMapping("/api/calculate")
    public Map<String, Object> charteCalculate(@RequestBody Map<String, Object> body) {
        return simulateurService.calculateCharte(body);
    }

    @GetMapping("/api/tpme/data")
    public Map<String, Object> tpmeData() {
        return simulateurService.tpmeData();
    }

    @PostMapping("/api/tpme/calculate")
    public Map<String, Object> tpmeCalculate(@RequestBody Map<String, Object> body) {
        return simulateurService.calculateTpme(body);
    }

    @GetMapping("/api/simulateur/health")
    public Map<String, String> simulateurHealth() {
        return Map.of("status", "ok");
    }

    @GetMapping("/api/simulateur/questions")
    public Map<String, Object> simulateurQuestions() {
        return simulateurService.simulateurQuestions();
    }

    @PostMapping("/api/simulateur/calculate")
    public Map<String, Object> simulateurCalculate(@RequestBody Map<String, Object> body) {
        return simulateurService.simulateurCalculate(body);
    }
}
