package ma.gov.micepp.ims.observatoire.support;

import java.time.Duration;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.http.ResponseEntity.BodyBuilder;

public final class ObsHttpCache {

    private ObsHttpCache() {
    }

    public static <T> ResponseEntity<T> cached120(T body) {
        return withCache(body, CacheControl.maxAge(Duration.ofSeconds(120)).cachePublic());
    }

    public static <T> ResponseEntity<T> noStore(T body) {
        BodyBuilder builder = ResponseEntity.ok();
        builder.header(HttpHeaders.CACHE_CONTROL, "no-store, no-cache, must-revalidate");
        builder.header(HttpHeaders.PRAGMA, "no-cache");
        return builder.body(body);
    }

    private static <T> ResponseEntity<T> withCache(T body, CacheControl control) {
        return ResponseEntity.ok().cacheControl(control).body(body);
    }
}
