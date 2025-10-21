package com.example.backend.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.*;

import java.util.List;

import static org.springframework.security.config.Customizer.withDefaults;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .cors(Customizer.withDefaults())
                .csrf(csrf -> csrf.disable())  // CSRF 토큰검증 관련
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/public/**").permitAll()  // 공개 경로
                        .requestMatchers("/api/telegraph").permitAll()  // React 공개 경로
                        .requestMatchers("/api/**","/").authenticated()
                        .anyRequest().permitAll()
                )
                .formLogin(withDefaults())
                .logout(logout -> logout.logoutUrl("/logout"));
        return http.build();
    }

    // InMemory 계정 생성 (rabi / pass1234)
    @Bean
    public UserDetailsService users() {
        UserDetails user = User.withUsername("rabi")
                .password("{noop}pass1234")  // {noop} = 비밀번호 암호화 안 함 (개발용)
                .roles("USER")
                .build();
        return new InMemoryUserDetailsManager(user);
    }

    // cors 설정
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:5173"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Content-Type", "Authorization", "X-Requested-With"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        source.registerCorsConfiguration("/login", config);
        return source;

    }
}