package uk.ac.rhul.group26.restaurant_menu_management.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.HttpStatus;

import java.io.IOException;
import java.util.Collections;
import java.util.concurrent.TimeUnit;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    @Autowired
    private JwtUtil jwtUtil;
    
    @Autowired
    private RedisTemplate<String, String> redisTemplate;

    private static final Logger logger = LoggerFactory.getLogger(JwtAuthenticationFilter.class);
    private static final String RATE_LIMIT_KEY_PREFIX = "rate_limit:";
    private static final String TOKEN_BLACKLIST_KEY_PREFIX = "blacklist:";
    private static final int MAX_REQUESTS_PER_MINUTE = 60;
    private static final int RATE_LIMIT_WINDOW_SECONDS = 60;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) 
            throws ServletException, IOException {
        
        logger.debug("=== Starting JWT Authentication Filter ===");
        logger.debug("Request URI: {}", request.getRequestURI());
        
        // Skip authentication for public endpoints
        if (isPublicEndpoint(request.getRequestURI())) {
            logger.debug("Skipping authentication for public endpoint: {}", request.getRequestURI());
            filterChain.doFilter(request, response);
            return;
        }

        String jwt = null;
        String username = null;
        String role = null;

        // Check Authorization header first
        final String authHeader = request.getHeader("Authorization");
        logger.debug("Authorization header: {}", authHeader);
        
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            jwt = authHeader.substring(7);
            logger.debug("Found JWT in Authorization header");
        } else {
            // Check cookies if no Authorization header
            jakarta.servlet.http.Cookie[] cookies = request.getCookies();
            logger.debug("No Authorization header, checking cookies. Cookie count: {}", cookies != null ? cookies.length : 0);
            
            if (cookies != null) {
                for (jakarta.servlet.http.Cookie cookie : cookies) {
                    logger.debug("Checking cookie: {}", cookie.getName());
                    if ("authToken".equals(cookie.getName())) {
                        jwt = cookie.getValue();
                        logger.debug("Found JWT in cookie");
                        break;
                    }
                }
            }
        }

        if (jwt == null) {
            logger.debug("No JWT token found in request");
        } else {
            logger.debug("JWT token found, length: {}", jwt.length());
        }

        // Skip rate limiting and blacklist checks for now
        logger.debug("Skipping rate limit and blacklist checks");

        if (jwt != null) {
            try {
                username = jwtUtil.getUsernameFromToken(jwt);
                role = jwtUtil.getRoleFromToken(jwt);
                
                logger.debug("Successfully extracted from token - Username: {}, Role: {}", username, role);
            } catch (Exception e) {
                logger.error("Error extracting token information", e);
                response.setStatus(HttpStatus.UNAUTHORIZED.value());
                return;
            }
        }

        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            logger.debug("Validating token for username: {}", username);
            if (jwtUtil.validateToken(jwt, username)) {
                logger.debug("Creating authority with role: {}", role);
                SimpleGrantedAuthority authority = new SimpleGrantedAuthority(role);
                
                UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                    username, null, Collections.singleton(authority)
                );
                
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authToken);

                logger.debug("Authentication successful - User: {}, Role: {}, Authorities: {}", 
                    username, role, authToken.getAuthorities());
            } else {
                logger.warn("Token validation failed for username: {}", username);
                // Skip blacklisting invalid tokens for now
                response.setStatus(HttpStatus.UNAUTHORIZED.value());
                return;
            }
        } else {
            logger.debug("No authentication needed or already authenticated - Username: {}, Current Auth: {}", 
                username, SecurityContextHolder.getContext().getAuthentication());
        }
        
        logger.debug("=== Completing JWT Authentication Filter ===");
        filterChain.doFilter(request, response);
    }

    private boolean isPublicEndpoint(String uri) {
        return uri.startsWith("/api/public/") || 
               uri.startsWith("/api/auth/login") || 
               uri.startsWith("/api/auth/register") ||
               uri.startsWith("/css/") ||
               uri.startsWith("/js/") ||
               uri.startsWith("/images/") ||
               uri.startsWith("/pages/landing/") ||
               uri.startsWith("/pages/customer/") ||
               uri.equals("/") ||
               uri.equals("/error") ||
               uri.equals("/index.html") ||
               uri.equals("/favicon.ico");
    }

    private boolean isRateLimitExceeded(String clientIp) {
        String key = RATE_LIMIT_KEY_PREFIX + clientIp;
        Long count = redisTemplate.opsForValue().increment(key);
        
        if (count == 1) {
            redisTemplate.expire(key, RATE_LIMIT_WINDOW_SECONDS, TimeUnit.SECONDS);
        }
        
        return count != null && count <= MAX_REQUESTS_PER_MINUTE;
    }

    private boolean isTokenBlacklisted(String token) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(TOKEN_BLACKLIST_KEY_PREFIX + token));
    }

    private void blacklistToken(String token) {
        // Add token to blacklist with expiration time
        redisTemplate.opsForValue().set(
            TOKEN_BLACKLIST_KEY_PREFIX + token,
            "blacklisted",
            jwtUtil.getTokenExpirationTime(token),
            TimeUnit.MILLISECONDS
        );
    }
}