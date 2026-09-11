package ma.gov.invest.bff.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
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
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.oidc.user.OidcUserAuthority;
import org.springframework.security.oauth2.core.user.OAuth2UserAuthority;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.security.web.authentication.logout.LogoutSuccessHandler;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;
import org.springframework.security.web.util.matcher.OrRequestMatcher;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.security.web.session.HttpSessionEventPublisher;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import jakarta.servlet.http.HttpSession;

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

    private final AppProperties appProperties;
    private final ClientRegistrationRepository clientRegistrationRepository;
    private final ma.gov.invest.bff.audit.BffAuditEventPublisher bffAuditEventPublisher;

    public SecurityConfig(AppProperties appProperties,
                          ClientRegistrationRepository clientRegistrationRepository,
                          ma.gov.invest.bff.audit.BffAuditEventPublisher bffAuditEventPublisher) {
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

        http
                .cors(Customizer.withDefaults())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(org.springframework.http.HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers(
                                "/actuator/health",
                                "/actuator/info",
                                "/api/public/**",
                                "/api/portail/**",
                                "/api/data",
                                "/api/data/**",
                                "/api/calculate",
                                "/api/tpme/**",
                                "/api/simulateur/**",
                                "/api/public/parcours/**",
                                "/api/health",
                                "/api/csrf",
                                "/api/auth/logout",
                                "/error",
                                "/login"
                        ).permitAll()
                        .anyRequest().authenticated())
                .csrf(csrf -> csrf
                        .csrfTokenRepository(csrfRepo)
                        .csrfTokenRequestHandler(csrfHandler)
                        .ignoringRequestMatchers(
                                "/api/portail/**",
                                "/api/data",
                                "/api/data/**",
                                "/api/calculate",
                                "/api/tpme/**",
                                "/api/simulateur/**",
                                "/api/public/parcours/**",
                                "/api/health",
                                "/api/auth/logout",
                                "/api/admin/**"
                        ))
                .oauth2Login(oauth2 -> oauth2
                        .loginPage("/oauth2/authorization/keycloak")
                        .authorizationEndpoint(endpoint -> endpoint
                                .authorizationRequestResolver(pkceResolver()))
                        .userInfoEndpoint(userInfo -> userInfo
                                .userAuthoritiesMapper(keycloakAuthoritiesMapper()))
                        .successHandler(successHandler())
                        .failureHandler((request, response, exception) ->
                                response.sendRedirect(
                                        appProperties.getBff().getFrontendUrl() + "/login?error=oauth")))
                .logout(logout -> logout
                        .logoutRequestMatcher(new OrRequestMatcher(
                                new AntPathRequestMatcher("/api/auth/logout", "GET"),
                                new AntPathRequestMatcher("/api/auth/logout", "POST")))
                        .addLogoutHandler((request, response, authentication) ->
                                bffAuditEventPublisher.publishLogout(authentication))
                        .logoutSuccessHandler(oidcLogoutSuccessHandler())
                        .invalidateHttpSession(true)
                        .clearAuthentication(true)
                        .deleteCookies("SESSION", "XSRF-TOKEN"))
                .sessionManagement(session -> session
                        .sessionFixation().migrateSession());

        return http.build();
    }

    private OAuth2AuthorizationRequestResolver pkceResolver() {
        DefaultOAuth2AuthorizationRequestResolver resolver =
                new DefaultOAuth2AuthorizationRequestResolver(
                        clientRegistrationRepository, "/oauth2/authorization");
        resolver.setAuthorizationRequestCustomizer(builder -> {
            OAuth2AuthorizationRequestCustomizers.withPkce().accept(builder);
            builder.additionalParameters(params -> params.put("prompt", "login"));
        });
        return resolver;
    }

    private AuthenticationSuccessHandler successHandler() {
        return (request, response, authentication) -> {
            boolean admin = hasAdminRole(authentication);
            if (!admin) {
                new SecurityContextLogoutHandler().logout(request, response, authentication);
                HttpSession session = request.getSession(false);
                if (session != null) {
                    session.invalidate();
                }
                response.sendRedirect(appProperties.getBff().getPostLogoutRedirectUri() + "?error=admin_required");
                return;
            }
            SimpleUrlAuthenticationSuccessHandler handler =
                    new SimpleUrlAuthenticationSuccessHandler(appProperties.getBff().getFrontendUrl());
            handler.setAlwaysUseDefaultTargetUrl(true);
            handler.onAuthenticationSuccess(request, response, authentication);
        };
    }

    private boolean hasAdminRole(org.springframework.security.core.Authentication authentication) {
        if (authentication == null) {
            return false;
        }
        if (authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(a -> "ROLE_ADMIN".equalsIgnoreCase(a) || "ADMIN".equalsIgnoreCase(a))) {
            return true;
        }
        Object principal = authentication.getPrincipal();
        if (principal instanceof org.springframework.security.oauth2.core.oidc.user.OidcUser oidc) {
            return extractRealmRoles(oidc.getIdToken().getClaims()).stream()
                    .map(GrantedAuthority::getAuthority)
                    .anyMatch(a -> "ROLE_ADMIN".equalsIgnoreCase(a))
                    || extractRealmRoles(oidc.getClaims()).stream()
                    .map(GrantedAuthority::getAuthority)
                    .anyMatch(a -> "ROLE_ADMIN".equalsIgnoreCase(a));
        }
        return false;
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
            response.sendRedirect(home != null && !home.isBlank() ? home : "http://localhost:5174/");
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
                "X-Correlation-ID", "X-Request-ID"));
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
