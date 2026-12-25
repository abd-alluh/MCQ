package com.mcq.test.config;

import com.mcq.test.domain.AppUser;
import com.mcq.test.domain.Role;
import com.mcq.test.repository.UserRepository;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DoctorBootstrapConfiguration {
    @Bean
    ApplicationRunner provisionDoctor(UserRepository users, PasswordEncoder passwords,
            @Value("${app.bootstrap.doctor.email:}") String email,
            @Value("${app.bootstrap.doctor.password:}") String password,
            @Value("${app.bootstrap.doctor.user-name:}") String userName) {
        return _ -> {
            if (email.isBlank() && password.isBlank() && userName.isBlank()) return;
            if (email.isBlank() || password.isBlank() || userName.isBlank()) {
                throw new IllegalStateException("Doctor bootstrap requires email, password, and user-name together");
            }
            String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
            if (!users.existsByEmail(normalizedEmail)) {
                users.save(new AppUser(userName.trim(), normalizedEmail, passwords.encode(password), Role.DOCTOR));
            }
        };
    }
}