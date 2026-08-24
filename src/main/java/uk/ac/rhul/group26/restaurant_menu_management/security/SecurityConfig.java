package uk.ac.rhul.group26.restaurant_menu_management.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.config.core.GrantedAuthorityDefaults;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.access.AccessDeniedHandlerImpl;
import org.springframework.security.web.header.writers.StaticHeadersWriter;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {
    
    @Autowired
    private JwtAuthenticationFilter jwtAuthFilter;
    
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }
    
    @Bean
    public GrantedAuthorityDefaults grantedAuthorityDefaults() {
        return new GrantedAuthorityDefaults(""); 
    }
    
    @Bean
    public AccessDeniedHandler accessDeniedHandler() {
        return new AccessDeniedHandlerImpl() {
            @Override
            public void handle(HttpServletRequest request, HttpServletResponse response,
                    org.springframework.security.access.AccessDeniedException accessDeniedException)
                    throws IOException, ServletException {
                response.sendRedirect("/denied/access-denied.html");
            }
        };
    }
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .headers(headers -> headers
                .frameOptions().sameOrigin())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(authorize -> authorize

            .requestMatchers(
                    "/", 
                    "/index.html",
                    "/css/**", 
                    "/js/**", 
                    "/images/**", 
                    "/pages/landing/**",
                    "/pages/landing/landing.html",
                    "/pages/landing/login/**",
                    "/pages/customer/**",
                    "/pages/customer/cstmr-frntpge/**",
                    "/pages/customer/cstmr-menu/**",
                    "/pages/customer/cstmr-menu/000-cstmr-menu.html",
                    "/pages/customer/cstmr-menu/000-cstmr-menu.js",
                    "/pages/customer/cstmr-menu/000-cstmr-menu.css",
                    "/error", 
                    "/webjars/**", 
                    "/favicon.ico",
                    "/api/user/register",
                    "/api/user/login"
                ).permitAll()
                
                .requestMatchers("/pages/staff/kitchen/**").hasAnyAuthority("ROLE_KITCHEN_STAFF", "ROLE_MANAGER")
                
                .requestMatchers("/pages/staff/waiter/**").hasAnyAuthority("ROLE_WAITER", "ROLE_MANAGER")
                
                .requestMatchers("/pages/staff/manager/**").hasAuthority("ROLE_MANAGER")

                .anyRequest().authenticated()
            )
            .exceptionHandling(exceptions -> exceptions
                .accessDeniedHandler(accessDeniedHandler())
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
            
        return http.build();
    }
}