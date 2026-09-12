package ma.gov.pp.bff.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.authority.mapping.GrantedAuthoritiesMapper;
import org.springframework.security.oauth2.client.oidc.web.logout.OidcClientInitiatedLogoutSuccessHandler;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.web.DefaultOAuth2AuthorizationRequestResolver;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestCustomizers;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestResolver;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.oidc.user.OidcUserAuthority;
import org.springframework.security.oauth2.core.user.OAuth2UserAuthority;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.security.web.authentication.LoginUrlAuthenticationEntryPoint;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.security.web.authentication.logout.LogoutSuccessHandler;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.security.web.session.HttpSessionEventPublisher;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;
import org.springframework.security.web.util.matcher.MediaTypeRequestMatcher;
import org.springframework.security.web.util.matcher.NegatedRequestMatcher;
import org.springframework.security.web.util.matcher.OrRequestMatcher;
import org.springframework.security.web.util.matcher.RequestMatcher;
import org.springframework.web.accept.HeaderContentNegotiationStrategy;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * BFF security: OAuth2 Authorization Code + PKCE, Redis-backed session cookies,
 * CSRF cookie. Access/refresh tokens never leave the BFF session (Redis).
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    static final String ATTR_SILENT = "OAUTH_SILENT";
    static final String ATTR_RETURN_TO = "OAUTH_RETURN_TO";

    private final AppProperties appProperties;
    private final ClientRegistrationRepository clientRegistrationRepository;
    private final ma.gov.pp.bff.audit.BffAuditEventPublisher bffAuditEventPublisher;

    public SecurityConfig(AppProperties appProperties,
                          ClientRegistrationRepository clientRegistrationRepository,
                          ma.gov.pp.bff.audit.BffAuditEventPublisher bffAuditEventPublisher) {
        this.appProperties = appProperties;
        this.clientRegistrationRepository = clientRegistrationRepository;
        this.bffAuditEventPublisher = bffAuditEventPublisher;
    }

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        CookieCsrfTokenRepository csrfRepo = CookieCsrfTokenRepository.withHttpOnlyFalse();
        csrfRepo.setCookieCustomizer(cookie -> cookie
                .secure(false)
                .sameSite("Lax")
                .path("/"));

        CsrfTokenRequestAttributeHandler csrfHandler = new CsrfTokenRequestAttributeHandler();
        csrfHandler.setCsrfRequestAttributeName("_csrf");

        // SPA / fetch must get 401 JSON — never a 302 to OAuth (CORS + wrong Host via Eureka).
        RequestMatcher apiPath = request -> {
            String uri = request.getRequestURI();
            return uri != null && uri.startsWith("/api/");
        };
        MediaTypeRequestMatcher jsonAccept = new MediaTypeRequestMatcher(
                new HeaderContentNegotiationStrategy(), MediaType.APPLICATION_JSON);
        jsonAccept.setUseEquals(false);
        RequestMatcher apiOrJson = new OrRequestMatcher(apiPath, jsonAccept);

        http
                .cors(Customizer.withDefaults())
                .headers(headers -> headers
                        .frameOptions(frame -> frame.disable())
                        .contentSecurityPolicy(csp -> csp.policyDirectives(
                                "frame-ancestors 'self' http://localhost:5173 http://127.0.0.1:5173")))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers(
                                "/actuator/health",
                                "/actuator/info",
                                "/api/public/**",
                                "/api/obs/public/**",
                                "/api/health",
                                "/api/csrf",
                                "/api/me",
                                "/api/auth/logout",
                                "/error",
                                "/login"
                        ).permitAll()
                        .anyRequest().authenticated())
                .exceptionHandling(ex -> ex
                        .defaultAuthenticationEntryPointFor(
                                (request, response, authException) -> {
                                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                                    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                                    response.getWriter().write(
                                            "{\"authenticated\":false,\"error\":\"unauthorized\"}");
                                },
                                apiOrJson)
                        .defaultAuthenticationEntryPointFor(
                                new LoginUrlAuthenticationEntryPoint(
                                        appProperties.getBff().getLoginUrl() != null
                                                && !appProperties.getBff().getLoginUrl().isBlank()
                                                ? appProperties.getBff().getLoginUrl()
                                                : "/oauth2/authorization/keycloak"),
                                new NegatedRequestMatcher(apiOrJson)))
                .csrf(csrf -> csrf
                        .csrfTokenRepository(csrfRepo)
                        .csrfTokenRequestHandler(csrfHandler)
                        .ignoringRequestMatchers(
                                "/api/obs/public/**",
                                "/api/health",
                                "/api/auth/logout"
                        ))
                .oauth2Login(oauth2 -> oauth2
                        .loginPage(appProperties.getBff().getLoginUrl() != null
                                && !appProperties.getBff().getLoginUrl().isBlank()
                                ? appProperties.getBff().getLoginUrl()
                                : "/oauth2/authorization/keycloak")
                        .authorizationEndpoint(endpoint -> endpoint
                                .authorizationRequestResolver(pkceResolver()))
                        .successHandler(successHandler())
                        .failureHandler((request, response, exception) -> {
                            org.slf4j.LoggerFactory.getLogger(SecurityConfig.class)
                                    .warn("OAuth2 login failed: {}", exception.toString());
                            HttpSession session = request.getSession(false);
                            boolean silent = session != null && "1".equals(session.getAttribute(ATTR_SILENT));
                            if (session != null) {
                                session.removeAttribute(ATTR_SILENT);
                                session.removeAttribute(ATTR_RETURN_TO);
                            }
                            if (silent) {
                                response.sendRedirect(imsSilentCallbackUrl() + "?fail=1");
                                return;
                            }
                            response.sendRedirect(imsLoginErrorUrl());
                        }))
                .logout(logout -> logout
                        .logoutRequestMatcher(new OrRequestMatcher(
                                new AntPathRequestMatcher("/api/auth/logout", "GET"),
                                new AntPathRequestMatcher("/api/auth/logout", "POST")))
                        .addLogoutHandler((request, response, authentication) ->
                                bffAuditEventPublisher.publishLogout(authentication))
                        .logoutSuccessHandler(oidcLogoutSuccessHandler())
                        .invalidateHttpSession(true)
                        .clearAuthentication(true)
                        .deleteCookies("PP_SESSION", "XSRF-TOKEN"))
                .sessionManagement(session -> session
                        .sessionFixation().migrateSession());

        return http.build();
    }

    private OAuth2AuthorizationRequestResolver pkceResolver() {
        DefaultOAuth2AuthorizationRequestResolver delegate =
                new DefaultOAuth2AuthorizationRequestResolver(
                        clientRegistrationRepository, "/oauth2/authorization");
        return new OAuth2AuthorizationRequestResolver() {
            @Override
            public OAuth2AuthorizationRequest resolve(HttpServletRequest request) {
                return customize(request, delegate.resolve(request));
            }

            @Override
            public OAuth2AuthorizationRequest resolve(HttpServletRequest request, String clientRegistrationId) {
                return customize(request, delegate.resolve(request, clientRegistrationId));
            }

            private OAuth2AuthorizationRequest customize(
                    HttpServletRequest request, OAuth2AuthorizationRequest resolved) {
                if (resolved == null) {
                    return null;
                }
                boolean silent = "1".equals(request.getParameter("silent"))
                        || "true".equalsIgnoreCase(request.getParameter("silent"));
                HttpSession session = request.getSession();
                if (silent) {
                    session.setAttribute(ATTR_SILENT, "1");
                }
                String returnTo = safeReturnTo(request.getParameter("returnTo"));
                if (returnTo != null) {
                    session.setAttribute(ATTR_RETURN_TO, returnTo);
                }
                OAuth2AuthorizationRequest.Builder builder = OAuth2AuthorizationRequest.from(resolved);
                OAuth2AuthorizationRequestCustomizers.withPkce().accept(builder);
                if (silent) {
                    builder.additionalParameters(params -> params.put("prompt", "none"));
                } else {
                    // Interactive Connexion always shows Keycloak credentials (no silent SSO after logout).
                    builder.additionalParameters(params -> params.put("prompt", "login"));
                }
                return builder.build();
            }
        };
    }

    private String safeReturnTo(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        String value = raw.strip();
        if (value.startsWith("/ims")) {
            return frontendOrigin() + value;
        }
        String origin = frontendOrigin();
        if (value.startsWith(origin + "/") || value.equals(origin)) {
            return value;
        }
        if (value.startsWith("http://127.0.0.1:5173/") || value.startsWith("http://localhost:5173/")) {
            return value;
        }
        return null;
    }

    private String frontendOrigin() {
        String frontend = appProperties.getBff().getFrontendUrl();
        if (frontend == null || frontend.isBlank()) {
            return "http://localhost:5173";
        }
        String base = frontend.endsWith("/") ? frontend.substring(0, frontend.length() - 1) : frontend;
        if (base.endsWith("/ims")) {
            return base.substring(0, base.length() - 4);
        }
        return base;
    }

    private String imsSilentCallbackUrl() {
        return frontendOrigin() + "/ims/silent-callback";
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

    private AuthenticationSuccessHandler successHandler() {
        return (request, response, authentication) -> {
            HttpSession session = request.getSession(false);
            boolean silent = session != null && "1".equals(session.getAttribute(ATTR_SILENT));
            String returnTo = session != null ? (String) session.getAttribute(ATTR_RETURN_TO) : null;
            if (session != null) {
                session.removeAttribute(ATTR_SILENT);
                session.removeAttribute(ATTR_RETURN_TO);
            }
            if (silent) {
                String target = safeReturnTo(returnTo);
                response.sendRedirect(target != null ? target : imsSilentCallbackUrl());
                return;
            }
            SimpleUrlAuthenticationSuccessHandler handler =
                    new SimpleUrlAuthenticationSuccessHandler(postLoginFrontendUrl(authentication));
            handler.setAlwaysUseDefaultTargetUrl(true);
            handler.onAuthenticationSuccess(request, response, authentication);
        };
    }

    private String postLoginFrontendUrl(org.springframework.security.core.Authentication authentication) {
        String origin = frontendOrigin();
        boolean admin = authentication != null && authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(a -> "ROLE_ADMIN".equalsIgnoreCase(a) || "ADMIN".equalsIgnoreCase(a));
        if (admin) {
            return origin + "/ims/dashboard";
        }
        return origin + "/ims/cncpp";
    }

    private LogoutSuccessHandler oidcLogoutSuccessHandler() {
        OidcClientInitiatedLogoutSuccessHandler oidc =
                new OidcClientInitiatedLogoutSuccessHandler(clientRegistrationRepository);
        String home = appProperties.getBff().getPostLogoutRedirectUri();
        oidc.setPostLogoutRedirectUri(home);
        return (request, response, authentication) -> {
            if (authentication != null && authentication.getPrincipal() instanceof OidcUser) {
                oidc.onLogoutSuccess(request, response, authentication);
                return;
            }
            response.sendRedirect(home != null && !home.isBlank() ? home : "http://localhost:5173/");
        };
    }

    @Bean
    GrantedAuthoritiesMapper keycloakAuthoritiesMapper() {
        return authorities -> {
            Set<GrantedAuthority> mapped = new HashSet<>();
            for (GrantedAuthority authority : authorities) {
                mapped.add(authority);
                if (authority instanceof OidcUserAuthority oidc) {
                    mapped.addAll(extractRealmRoles(oidc.getIdToken().getClaims()));
                    mapped.addAll(extractRealmRoles(oidc.getUserInfo().getClaims()));
                } else if (authority instanceof OAuth2UserAuthority oauth2) {
                    mapped.addAll(extractRealmRoles(oauth2.getAttributes()));
                }
            }
            return mapped;
        };
    }

    @SuppressWarnings("unchecked")
    private Collection<? extends GrantedAuthority> extractRealmRoles(Map<String, Object> claims) {
        Set<GrantedAuthority> roles = new HashSet<>();
        if (claims == null) {
            return roles;
        }
        Object realmAccess = claims.get("realm_access");
        if (realmAccess instanceof Map<?, ?> map) {
            Object rolesObj = map.get("roles");
            if (rolesObj instanceof Collection<?> collection) {
                for (Object role : collection) {
                    String name = String.valueOf(role);
                    roles.add(new SimpleGrantedAuthority("ROLE_" + name.toUpperCase()));
                }
            }
        }
        return roles;
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        List<String> origins = appProperties.getCors().getAllowedOrigins();
        config.setAllowedOrigins(origins);
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of(
                "Authorization", "Content-Type", "X-CSRF-TOKEN", "X-XSRF-TOKEN",
                "X-Correlation-ID", "X-Request-ID", "Accept"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    HttpSessionEventPublisher httpSessionEventPublisher() {
        return new HttpSessionEventPublisher();
    }
}
