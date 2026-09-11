package ma.gov.micepp.ims.config;

import com.corundumstudio.socketio.SocketIOServer;
import com.corundumstudio.socketio.listener.ConnectListener;
import jakarta.annotation.PreDestroy;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.gov.micepp.ims.notification.support.SocketNotificationEmitter;
import ma.gov.micepp.ims.user.repository.UserRepository;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;

/**
 * Socket.IO for notifications. Auth via Keycloak JWT (same as resource server).
 * The JWT must be present on the Engine.IO handshake (query {@code token}) because
 * ConnectListener runs before the Socket.IO AUTH packet.
 */
@Slf4j
@Configuration
@RequiredArgsConstructor
@ConditionalOnProperty(prefix = "ims.socket", name = "enabled", havingValue = "true")
public class SocketIoServerConfig {

    private final ImsProperties imsProperties;
    private final JwtDecoder jwtDecoder;
    private final UserRepository userRepository;
    private SocketIOServer server;

    @Bean
    SocketIOServer socketIOServer() {
        com.corundumstudio.socketio.Configuration config = new com.corundumstudio.socketio.Configuration();
        config.setPort(imsProperties.getSocket().getPort());
        config.setOrigin("*");
        config.setAllowCustomRequests(true);
        server = new SocketIOServer(config);
        server.addConnectListener(connectListener());
        server.start();
        log.info("Socket.IO server started on port {}", imsProperties.getSocket().getPort());
        return server;
    }

    private ConnectListener connectListener() {
        return client -> {
            String token = extractToken(client.getHandshakeData().getAuthToken());
            if (token == null || token.isBlank()) {
                String authHeader = client.getHandshakeData().getHttpHeaders().get("Authorization");
                if (authHeader != null && authHeader.startsWith("Bearer ")) {
                    token = authHeader.substring(7).trim();
                }
            }
            if (token == null || token.isBlank()) {
                token = client.getHandshakeData().getSingleUrlParam("token");
            }
            if (token == null || token.isBlank()) {
                log.warn("Socket.IO connect rejected: missing token (sid={})", client.getSessionId());
                client.disconnect();
                return;
            }
            try {
                Jwt jwt = jwtDecoder.decode(token);
                String username = jwt.getClaimAsString("preferred_username");
                if (username == null || username.isBlank()) {
                    username = jwt.getSubject();
                }
                var user = userRepository.findByUsername(username).orElse(null);
                if (user == null || !Boolean.TRUE.equals(user.getActive()) || user.getRole() == null) {
                    log.warn("Socket.IO connect rejected: unknown user {}", username);
                    client.disconnect();
                    return;
                }
                String room = SocketNotificationEmitter.userRoom(user.getId());
                client.joinRoom(room);
                log.info("Socket.IO connected user={} room={} sid={}", username, room, client.getSessionId());
            } catch (Exception ex) {
                log.warn("Socket.IO connect rejected: {}", ex.getMessage());
                client.disconnect();
            }
        };
    }

    @SuppressWarnings("unchecked")
    private static String extractToken(Object authToken) {
        if (authToken instanceof Map<?, ?> auth) {
            Object value = auth.get("token");
            return value == null ? null : String.valueOf(value);
        }
        return authToken == null ? null : String.valueOf(authToken);
    }

    @PreDestroy
    void stop() {
        if (server != null) {
            server.stop();
        }
    }
}
