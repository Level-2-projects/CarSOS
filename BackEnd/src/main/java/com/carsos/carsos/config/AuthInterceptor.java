package com.carsos.carsos.config;

import com.carsos.carsos.exception.ApiException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class AuthInterceptor implements HandlerInterceptor {

    private final TokenService tokens;

    public AuthInterceptor(TokenService tokens) {
        this.tokens = tokens;
    }

    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) {
        if ("OPTIONS".equalsIgnoreCase(req.getMethod())) return true;

        String path = req.getRequestURI();
        if (path.startsWith("/api/auth/") || path.equals("/api/hello")) return true;

        String header = req.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer "))
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Missing token");

        TokenService.TokenData data = tokens.verify(header.substring(7));

        String required;
        if (path.startsWith("/api/provider")) required = "PROVIDER";
        else if (path.startsWith("/api/worker")) required = "WORKER";
        else required = "CUSTOMER";

        if (!required.equals(data.role()))
            throw new ApiException(HttpStatus.FORBIDDEN, "Forbidden for role " + data.role());

        req.setAttribute("userId", data.userId());
        return true;
    }
}