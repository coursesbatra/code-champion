package com.example.auth.security;

import com.example.auth.model.User;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.stereotype.Service;

/** Signs and checks the two tokens, and builds the refresh cookie. */
@Service
public class TokenService {

    public static final String REFRESH_COOKIE = "refreshToken";

    private final JwtEncoder accessEncoder;
    private final JwtDecoder accessDecoder;
    private final JwtEncoder refreshEncoder;
    private final JwtDecoder refreshDecoder;
    private final Duration accessTtl;
    private final Duration refreshTtl;
    private final boolean secureCookie;

    public TokenService(
            @Value("${app.jwt.access-secret}") String accessSecret,
            @Value("${app.jwt.refresh-secret}") String refreshSecret,
            @Value("${app.jwt.access-ttl}") Duration accessTtl,
            @Value("${app.jwt.refresh-days}") int refreshDays,
            @Value("${app.cookie.secure}") boolean secureCookie) {
        SecretKey accessKey = hmacKey(accessSecret);
        SecretKey refreshKey = hmacKey(refreshSecret);
        this.accessEncoder = new NimbusJwtEncoder(new ImmutableSecret<>(accessKey));
        this.accessDecoder = NimbusJwtDecoder.withSecretKey(accessKey).macAlgorithm(MacAlgorithm.HS256).build();
        this.refreshEncoder = new NimbusJwtEncoder(new ImmutableSecret<>(refreshKey));
        this.refreshDecoder = NimbusJwtDecoder.withSecretKey(refreshKey).macAlgorithm(MacAlgorithm.HS256).build();
        this.accessTtl = accessTtl;
        this.refreshTtl = Duration.ofDays(refreshDays);
        this.secureCookie = secureCookie;
    }

    /** HS256 needs a secret of at least 32 bytes: use the long random strings from Set-up. */
    private static SecretKey hmacKey(String secret) {
        return new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
    }

    /** Access token: short-lived (15 min), sent in the Authorization header, kept in memory by React. */
    public String signAccessToken(User user) {
        return sign(accessEncoder, claims(user, accessTtl).build());
    }

    /** Refresh token: long-lived (7 days), stored in an httpOnly cookie that JavaScript can't read. */
    public String signRefreshToken(User user) {
        return sign(refreshEncoder, claims(user, refreshTtl).claim("version", user.getTokenVersion()).build());
    }

    /** Both throw JwtException if the token is invalid or expired. */
    public Jwt verifyAccessToken(String token) {
        return accessDecoder.decode(token);
    }

    public Jwt verifyRefreshToken(String token) {
        return refreshDecoder.decode(token);
    }

    /** Only sent to /api/auth, never readable by JavaScript, SameSite=Strict, HTTPS-only in production. */
    public ResponseCookie refreshCookie(String token) {
        return cookie(token, refreshTtl);
    }

    /** The same cookie with Max-Age=0: the browser deletes it. */
    public ResponseCookie clearRefreshCookie() {
        return cookie("", Duration.ZERO);
    }

    private ResponseCookie cookie(String value, Duration maxAge) {
        return ResponseCookie.from(REFRESH_COOKIE, value)
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite("Strict")
                .path("/api/auth")
                .maxAge(maxAge)
                .build();
    }

    private static JwtClaimsSet.Builder claims(User user, Duration ttl) {
        Instant now = Instant.now();
        return JwtClaimsSet.builder()
                .subject(user.getId().toString()) // only the id: a JWT can be read by anyone
                .issuedAt(now)
                .expiresAt(now.plus(ttl));
    }

    private static String sign(JwtEncoder encoder, JwtClaimsSet claims) {
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }
}
