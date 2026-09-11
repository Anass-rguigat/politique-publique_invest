package ma.gov.micepp.ims.auth.helper;

import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import ma.gov.micepp.ims.config.ImsProperties;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.time.Duration;

@Component
@RequiredArgsConstructor
public class CookieHelper {

    private final ImsProperties imsProperties;

    public void setRefreshCookies(HttpServletResponse response, String refreshToken, String refreshCsrf) {
        ImsProperties.Jwt jwt = imsProperties.getJwt();
        int maxAgeSeconds = refreshMaxAgeSeconds();

        response.addHeader(
                "Set-Cookie",
                buildCookie(jwt.getRefreshCookieName(), refreshToken, jwt.getRefreshCookiePath(), maxAgeSeconds, true)
                        .toString());

        if (jwt.isCookieCsrfProtect()) {
            response.addHeader(
                    "Set-Cookie",
                    buildCookie(jwt.getRefreshCsrfCookieName(), refreshCsrf, jwt.getRefreshCsrfCookiePath(), maxAgeSeconds, false)
                            .toString());
        }
    }

    public void setSessionActiveCookie(HttpServletResponse response) {
        ImsProperties.Jwt jwt = imsProperties.getJwt();
        response.addHeader(
                "Set-Cookie",
                buildCookie(jwt.getSessionActiveCookieName(), "1", "/", refreshMaxAgeSeconds(), false).toString());
    }

    public void clearAuthCookies(HttpServletResponse response) {
        ImsProperties.Jwt jwt = imsProperties.getJwt();
        expireCookie(response, jwt.getRefreshCookieName(), jwt.getRefreshCookiePath(), true);
        if (jwt.isCookieCsrfProtect()) {
            expireCookie(response, jwt.getRefreshCsrfCookieName(), jwt.getRefreshCsrfCookiePath(), false);
        }
        expireCookie(response, jwt.getSessionActiveCookieName(), "/", false);
    }

    public int refreshMaxAgeSeconds() {
        return imsProperties.getJwt().getRefreshTokenExpirationDays() * 24 * 60 * 60;
    }

    private void expireCookie(HttpServletResponse response, String name, String path, boolean httpOnly) {
        ResponseCookie cookie = ResponseCookie.from(name, "")
                .path(path)
                .maxAge(Duration.ZERO)
                .httpOnly(httpOnly)
                .secure(imsProperties.getJwt().isCookieSecure())
                .sameSite(imsProperties.getJwt().getCookieSameSite())
                .build();
        response.addHeader("Set-Cookie", cookie.toString());
    }

    private ResponseCookie buildCookie(String name, String value, String path, int maxAgeSeconds, boolean httpOnly) {
        return ResponseCookie.from(name, value)
                .path(path)
                .maxAge(Duration.ofSeconds(maxAgeSeconds))
                .httpOnly(httpOnly)
                .secure(imsProperties.getJwt().isCookieSecure())
                .sameSite(imsProperties.getJwt().getCookieSameSite())
                .build();
    }
}
