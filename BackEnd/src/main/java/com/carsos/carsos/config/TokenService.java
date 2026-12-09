package com.carsos.carsos.config;

import com.carsos.carsos.exception.ApiException;
import com.carsos.carsos.model.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;

@Service
public class TokenService {

    public record TokenData(Integer userId, String role) {}

    @Value("${app.token.secret}")
    private String secret;

    @Value("${app.token.expiration-ms:86400000}")
    private long expirationMs;

    public String generate(User user) {
        String payload = user.getUserId() + "|" + user.getRole().name() + "|"
                + (System.currentTimeMillis() + expirationMs);
        String encoded = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(payload.getBytes(StandardCharsets.UTF_8));
        return encoded + "." + sign(encoded);
    }

    public TokenData verify(String token) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length != 2) throw new IllegalArgumentException();
            byte[] expected = sign(parts[0]).getBytes(StandardCharsets.UTF_8);
            if (!MessageDigest.isEqual(expected, parts[1].getBytes(StandardCharsets.UTF_8)))
                throw new IllegalArgumentException();
            String payload = new String(Base64.getUrlDecoder().decode(parts[0]), StandardCharsets.UTF_8);
            String[] p = payload.split("\\|");
            if (Long.parseLong(p[2]) < System.currentTimeMillis())
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Token expired");
            return new TokenData(Integer.valueOf(p[0]), p[1]);
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid token");
        }
    }

    private String sign(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}