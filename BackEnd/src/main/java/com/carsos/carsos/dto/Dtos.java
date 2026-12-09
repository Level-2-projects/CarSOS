package com.carsos.carsos.dto;

import com.carsos.carsos.model.RequestStatus;
import com.carsos.carsos.model.ServiceType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class Dtos {

    public record RegisterRequest(
            @NotBlank String fullName,
            @NotBlank @Email String email,
            @NotBlank String phone,
            @NotBlank @Size(min = 8) String password) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password) {}

    public record AuthResponse(String token, String role) {}

    public record CreateRequestDto(
            Integer diagnosticOptionId,
            String problemDescription,
            @NotBlank String carInfo,
            @NotNull BigDecimal latitude,
            @NotNull BigDecimal longitude,
            String address,
            ServiceType serviceType) {}

    public record AssignDto(@NotNull Integer workerId) {}

    public record WorkerResponse(
            Integer workerId,
            String fullName,
            String phone,
            String specialization) {}

    public record RequestResponse(
            Integer requestId,
            RequestStatus status,
            ServiceType serviceType,
            String problemDescription,
            String carInfo,
            BigDecimal latitude,
            BigDecimal longitude,
            String address,
            String diagnosticOptionName,
            String customerName,
            String customerPhone,
            String workerName,
            LocalDateTime createdAt) {}
}
