package ma.gov.platform.audit.config;

import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.convert.converter.Converter;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtDecoders;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationProvider;
import org.springframework.security.oauth2.server.resource.authentication.JwtIssuerAuthenticationManagerResolver;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String primaryIssuer;

    /**
     * Prefer JWK fetch inside Docker (keycloak hostname) while token {@code iss}
     * stays {@code http://localhost:8081/...} for browser tokens.
     */
    @Value("${spring.security.oauth2.resourceserver.jwt.jwk-set-uri:}")
    private String jwkSetUri;

    @Value("${app.security.additional-issuer-uris:}")
    private List<String> additionalIssuers;

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        List<String> issuers = new ArrayList<>();
        issuers.add(primaryIssuer);
        if (additionalIssuers != null) {
            issuers.addAll(additionalIssuers.stream().filter(s -> s != null && !s.isBlank()).toList());
        }

        JwtAuthenticationConverter converter = jwtAuthenticationConverter();
        Map<String, AuthenticationManager> managers = new HashMap<>();
        for (String issuer : issuers) {
            JwtDecoder decoder = buildDecoder(issuer);
            JwtAuthenticationProvider provider = new JwtAuthenticationProvider(decoder);
            provider.setJwtAuthenticationConverter(converter);
            managers.put(issuer, provider::authenticate);
        }
        JwtIssuerAuthenticationManagerResolver customResolver =
            new JwtIssuerAuthenticationManagerResolver(managers::get);

        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers(
                    "/error",
                    "/actuator/health",
                    "/actuator/info",
                    "/api/audit/health"
                ).permitAll()
                .requestMatchers(HttpMethod.POST, "/api/audit/events").authenticated()
                .requestMatchers("/api/audit/**").hasAnyRole("ADMIN", "VALIDATOR")
                .anyRequest().authenticated())
            .oauth2ResourceServer(oauth2 -> oauth2.authenticationManagerResolver(customResolver));
        return http.build();
    }

    private JwtDecoder buildDecoder(String issuer) {
        if (jwkSetUri != null && !jwkSetUri.isBlank()) {
            NimbusJwtDecoder decoder = NimbusJwtDecoder.withJwkSetUri(jwkSetUri).build();
            OAuth2TokenValidator<Jwt> validator = new DelegatingOAuth2TokenValidator<>(
                JwtValidators.createDefaultWithIssuer(issuer)
            );
            decoder.setJwtValidator(validator);
            return decoder;
        }
        return JwtDecoders.fromIssuerLocation(issuer);
    }

    @Bean
    JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(new KeycloakRealmRoleConverter());
        return converter;
    }

    static class KeycloakRealmRoleConverter implements Converter<Jwt, Collection<GrantedAuthority>> {
        @Override
        @SuppressWarnings("unchecked")
        public Collection<GrantedAuthority> convert(Jwt jwt) {
            Set<GrantedAuthority> out = new HashSet<>();
            Object realmAccess = jwt.getClaims().get("realm_access");
            if (realmAccess instanceof Map<?, ?> map) {
                Object roles = map.get("roles");
                if (roles instanceof Collection<?> col) {
                    for (Object r : col) {
                        String role = String.valueOf(r).toUpperCase();
                        out.add(new SimpleGrantedAuthority(role));
                        out.add(new SimpleGrantedAuthority("ROLE_" + role));
                    }
                }
            }
            String azp = jwt.getClaimAsString("azp");
            if (azp != null && azp.endsWith("-s2s")) {
                out.add(new SimpleGrantedAuthority("ROLE_SERVICE"));
                out.add(new SimpleGrantedAuthority("SERVICE"));
            }
            return out.stream().collect(Collectors.toSet());
        }
    }
}
