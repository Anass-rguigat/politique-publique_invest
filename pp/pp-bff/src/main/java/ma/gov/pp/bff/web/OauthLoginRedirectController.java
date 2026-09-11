package ma.gov.pp.bff.web;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import ma.gov.pp.bff.config.AppProperties;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

import java.io.IOException;

/**
 * Never serve Spring Security's generated OAuth login page (client name, "Invalid credentials").
 */
@Controller
public class OauthLoginRedirectController {

    private final AppProperties appProperties;

    public OauthLoginRedirectController(AppProperties appProperties) {
        this.appProperties = appProperties;
    }

    @GetMapping("/login")
    public void hideDefaultLoginPage(HttpServletRequest request, HttpServletResponse response) throws IOException {
        if (request.getParameter("error") != null) {
            response.sendRedirect(imsLoginErrorUrl());
            return;
        }
        response.sendRedirect("/oauth2/authorization/keycloak");
    }

    private String imsLoginErrorUrl() {
        String frontend = appProperties.getBff().getFrontendUrl();
        if (frontend == null || frontend.isBlank()) {
            frontend = "http://localhost:5173/ims";
        }
        String base = frontend.endsWith("/") ? frontend.substring(0, frontend.length() - 1) : frontend;
        if (base.endsWith("/ims")) {
            return base + "/login?error=oauth";
        }
        return base + "/ims/login?error=oauth";
    }
}
