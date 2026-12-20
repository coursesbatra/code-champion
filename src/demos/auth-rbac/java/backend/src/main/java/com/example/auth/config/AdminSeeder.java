package com.example.auth.config;

import com.example.auth.model.Role;
import com.example.auth.model.User;
import com.example.auth.repository.UserRepository;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Creates the first admin (nobody can become admin through the API on their own).
 * Only runs with the "seed" profile: ./mvnw spring-boot:run -Dspring-boot.run.profiles=seed
 * Uses ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_NAME from .env.
 */
@Component
@Profile("seed")
public class AdminSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final String name;
    private final String email;
    private final String password;

    public AdminSeeder(UserRepository users, PasswordEncoder passwordEncoder,
            @Value("${app.admin.name}") String name,
            @Value("${app.admin.email}") String email,
            @Value("${app.admin.password}") String password) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.name = name;
        this.email = email.strip().toLowerCase(Locale.ROOT);
        this.password = password;
    }

    @Override
    public void run(String... args) {
        if (email.isBlank() || password.isBlank()) {
            log.error("❌ Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first.");
            return;
        }
        users.findByEmail(email).ifPresentOrElse(
                existing -> {
                    existing.setRole(Role.ADMIN);
                    users.save(existing);
                    log.info("✅ {} is now an admin.", email);
                },
                () -> {
                    users.save(new User(name, email, passwordEncoder.encode(password), Role.ADMIN));
                    log.info("✅ Admin {} created.", email);
                });
    }
}
