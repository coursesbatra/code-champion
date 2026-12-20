package com.example.auth.security;

import com.example.auth.config.Permissions;
import com.example.auth.exception.JsonError;
import com.example.auth.repository.UserRepository;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

/**
 * The whole access policy, readable at a glance.
 * Gate 2, AUTHORIZATION: "are you allowed to do this?" Each rule names the permission it needs.
 *   401 = we don't know who you are, 403 = we know who you are, but you're not allowed.
 */
@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http, TokenService tokens, UserRepository users) throws Exception {
        http
                // No sessions and no login form: every request carries its own access token.
                .csrf(csrf -> csrf.disable()) // the only cookie is SameSite=Strict and scoped to /api/auth
                .cors(Customizer.withDefaults())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/me").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/users").hasAuthority(Permissions.USERS_READ)
                        .requestMatchers(HttpMethod.PATCH, "/api/users/*/role").hasAuthority(Permissions.USERS_UPDATE_ROLE)
                        .requestMatchers(HttpMethod.DELETE, "/api/users/*").hasAuthority(Permissions.USERS_DELETE)
                        .requestMatchers("/api/users/**").authenticated()
                        .anyRequest().permitAll()) // register, login, refresh, logout
                .exceptionHandling(errors -> errors
                        .authenticationEntryPoint((request, response, ex) -> {
                            Object reason = request.getAttribute(AuthenticationFilter.ERROR_ATTRIBUTE);
                            JsonError.write(response, 401, reason != null ? reason.toString() : "Not signed in.");
                        })
                        .accessDeniedHandler((request, response, ex) ->
                                JsonError.write(response, 403, "You don't have permission to do this.")))
                .addFilterBefore(new RateLimitFilter(), UsernamePasswordAuthenticationFilter.class)
                .addFilterBefore(new AuthenticationFilter(tokens, users), UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    /** allowCredentials lets the browser send the refresh cookie from the React app. */
    @Bean
    CorsConfigurationSource corsConfigurationSource(@Value("${app.cors.allowed-origin}") String allowedOrigin) {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(allowedOrigin));
        config.setAllowedMethods(List.of("GET", "POST", "PATCH", "DELETE"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        config.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        return source;
    }

    /** BCrypt with strength 12, like the Node.js lesson: slow on purpose, so guessing is expensive. */
    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }
}
