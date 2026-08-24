package uk.ac.rhul.group26.restaurant_menu_management.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import uk.ac.rhul.group26.restaurant_menu_management.model.User;
import uk.ac.rhul.group26.restaurant_menu_management.repository.UserRepository;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Component
public class JwtUtil {
    private static final Logger logger = LoggerFactory.getLogger(JwtUtil.class);
    
    @Value("${jwt.secret:yourSecretKey}")
    private String secret;
    
    @Value("${jwt.expiration:86400000}")
    private long expiration; 
    
    @Autowired
    private UserRepository userRepository;
    
    public String generateToken(String username) {
        logger.debug("Generating token for username: {}", username);
        User user = userRepository.findByUsername(username);
        if (user == null) {
            logger.error("User not found for username: {}", username);
            throw new RuntimeException("User not found");
        }
        
        Map<String, Object> claims = new HashMap<>();
        claims.put("role", user.getRole().toString());
        logger.debug("Adding claims to token - Role: {}", user.getRole().toString());
        
        String token = Jwts.builder()
            .setClaims(claims)
            .setSubject(username)
            .setIssuedAt(new Date())
            .setExpiration(new Date(System.currentTimeMillis() + expiration))
            .signWith(getSigningKey(), SignatureAlgorithm.HS256)
            .compact();
            
        logger.debug("Token generated successfully");
        return token;
    }
    
    public String getUsernameFromToken(String token) {
        logger.debug("Extracting username from token");
        String username = getClaimFromToken(token, Claims::getSubject);
        logger.debug("Username extracted: {}", username);
        return username;
    }
    
    public String getRoleFromToken(String token) {
        logger.debug("Extracting role from token");
        final Claims claims = getAllClaimsFromToken(token);
        String role = claims.get("role", String.class);
        logger.debug("Role extracted: {}", role);
        return role;
    }
    
    public Boolean isTokenExpired(String token) {
        logger.debug("Checking if token is expired");
        final Date expiration = getExpirationDateFromToken(token);
        boolean expired = expiration.before(new Date());
        logger.debug("Token expiration check - Expired: {}, Expiration date: {}", expired, expiration);
        return expired;
    }
    
    public Date getExpirationDateFromToken(String token) {
        logger.debug("Getting expiration date from token");
        Date expiration = getClaimFromToken(token, Claims::getExpiration);
        logger.debug("Token expiration date: {}", expiration);
        return expiration;
    }
    
    public <T> T getClaimFromToken(String token, Function<Claims, T> claimsResolver) {
        logger.debug("Getting claim from token");
        final Claims claims = getAllClaimsFromToken(token);
        T result = claimsResolver.apply(claims);
        logger.debug("Claim extracted: {}", result);
        return result;
    }
    
    private Claims getAllClaimsFromToken(String token) {
        logger.debug("Getting all claims from token");
        try {
            Claims claims = Jwts.parserBuilder()
                   .setSigningKey(getSigningKey())
                   .build()
                   .parseClaimsJws(token)
                   .getBody();
            logger.debug("Successfully parsed token claims");
            return claims;
        } catch (Exception e) {
            logger.error("Error parsing token claims", e);
            throw e;
        }
    }
    
    private Key getSigningKey() {
        logger.debug("Getting signing key");
        return Keys.hmacShaKeyFor(secret.getBytes());
    }
    
    public Boolean validateToken(String token, String username) {
        logger.debug("Validating token for username: {}", username);
        final String tokenUsername = getUsernameFromToken(token);
        boolean valid = tokenUsername.equals(username) && !isTokenExpired(token);
        logger.debug("Token validation result: {}, Token username: {}", valid, tokenUsername);
        return valid;
    }
    
    public long getTokenExpirationTime(String token) {
        logger.debug("Getting token expiration time");
        Claims claims = Jwts.parserBuilder()
            .setSigningKey(getSigningKey())
            .build()
            .parseClaimsJws(token)
            .getBody();
        long expirationTime = claims.getExpiration().getTime() - System.currentTimeMillis();
        logger.debug("Token expiration time: {} ms", expirationTime);
        return expirationTime;
    }
}