package com.fintrack.fintrackbackend.security;

import com.fintrack.fintrackbackend.JwtUtil;
import com.fintrack.fintrackbackend.service.UserDetailsServiceImpl;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserDetailsServiceImpl userDetailsService;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        final String authHeader = request.getHeader("Authorization");
        String username = null;
        String token = null;

        // Logging request info
        System.out.println("🔐 JWT Filter running for URI: " + request.getRequestURI());
        System.out.println("🔐 Authorization Header: " + authHeader);

        // Extract token and username
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7);
            try {
                username = jwtUtil.extractUsername(token);
                System.out.println("🔐 Username extracted from token: " + username);
            } catch (Exception e) {
                System.out.println("❌ Error extracting JWT username: " + e.getMessage());
            }
        } else {
            System.out.println("⚠️ No Bearer token found in Authorization header.");
        }

        // If valid username and no authentication set yet
        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            UserDetails userDetails = userDetailsService.loadUserByUsername(username);

            if (jwtUtil.validateToken(token)) {
                UsernamePasswordAuthenticationToken authToken =
                        new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());

                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                SecurityContextHolder.getContext().setAuthentication(authToken);
                System.out.println("✅ JWT validated. Authentication set for user: " + username);
            } else {
                System.out.println("❌ JWT validation failed or token expired for user: " + username);
            }
        } else if (username != null) {
            System.out.println("ℹ️ Authentication already present in SecurityContext for user: " + username);
        }

        // Continue filter chain
        filterChain.doFilter(request, response);
    }
}
