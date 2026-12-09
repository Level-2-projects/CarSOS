package com.carsos.carsos.service;

import com.carsos.carsos.dto.Dtos.*;
import com.carsos.carsos.exception.ApiException;
import com.carsos.carsos.model.*;
import com.carsos.carsos.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class RequestService {

    private final AssistanceRequestRepository requests;
    private final UserRepository users;
    private final CenterRepository centers;
    private final WorkerRepository workers;
    private final DiagnosticOptionRepository options;

    public RequestService(AssistanceRequestRepository requests, UserRepository users,
                          CenterRepository centers, WorkerRepository workers,
                          DiagnosticOptionRepository options) {
        this.requests = requests;
        this.users = users;
        this.centers = centers;
        this.workers = workers;
        this.options = options;
    }

    // ================= Customer =================

    public List<DiagnosticOption> diagnosticOptions() {
        return options.findAll();
    }

    @Transactional
    public RequestResponse create(Integer userId, CreateRequestDto dto) {
        User customer = users.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));

        boolean noOption = dto.diagnosticOptionId() == null;
        boolean noText = dto.problemDescription() == null || dto.problemDescription().isBlank();
        if (noOption && noText)
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Provide a problem description or choose a diagnostic option");

        AssistanceRequest r = new AssistanceRequest();
        r.setCustomer(customer);
        r.setCarInfo(dto.carInfo());
        r.setProblemDescription(dto.problemDescription());
        r.setLatitude(dto.latitude());
        r.setLongitude(dto.longitude());
        r.setAddress(dto.address());
        r.setServiceType(dto.serviceType() != null ? dto.serviceType() : ServiceType.GENERAL);
        r.setStatus(RequestStatus.PENDING);
        r.setCreatedAt(LocalDateTime.now());

        if (!noOption) {
            r.setDiagnosticOption(options.findById(dto.diagnosticOptionId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Diagnostic option not found")));
        }

        r.setCenter(nearestCenter(dto.latitude(), dto.longitude()));
        return toResponse(requests.save(r));
    }

    // ================= Provider (Center) =================

    public List<RequestResponse> providerRequests(Integer userId) {
        Center center = centerOf(userId);
        return requests.findByCenterOrderByCreatedAtDesc(center).stream().map(this::toResponse).toList();
    }

    public RequestResponse providerRequest(Integer userId, Integer requestId) {
        return toResponse(ownedByCenter(userId, requestId));
    }

    @Transactional
    public RequestResponse accept(Integer userId, Integer requestId) {
        AssistanceRequest r = ownedByCenter(userId, requestId);
        requireStatus(r, RequestStatus.PENDING);
        r.setStatus(RequestStatus.ACCEPTED);
        return toResponse(requests.save(r));
    }

    @Transactional
    public RequestResponse reject(Integer userId, Integer requestId) {
        AssistanceRequest r = ownedByCenter(userId, requestId);
        requireStatus(r, RequestStatus.PENDING);
        r.setStatus(RequestStatus.REJECTED);
        return toResponse(requests.save(r));
    }

    public List<WorkerResponse> centerWorkers(Integer userId) {
        Center center = centerOf(userId);
        return workers.findByCenter(center).stream()
                .map(w -> new WorkerResponse(w.getWorkerId(), w.getUser().getFullName(),
                        w.getUser().getPhone(), w.getSpecialization()))
                .toList();
    }

    @Transactional
    public RequestResponse assign(Integer userId, Integer requestId, Integer workerId) {
        AssistanceRequest r = ownedByCenter(userId, requestId);
        requireStatus(r, RequestStatus.ACCEPTED);

        Worker w = workers.findById(workerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Worker not found"));
        if (!w.getCenter().getCenterId().equals(r.getCenter().getCenterId()))
            throw new ApiException(HttpStatus.FORBIDDEN, "Worker belongs to another center");

        r.setAssignedWorker(w);
        r.setStatus(RequestStatus.ASSIGNED);
        return toResponse(requests.save(r));
    }

    // ================= Worker =================

    public List<RequestResponse> workerRequests(Integer userId) {
        Worker w = workerOf(userId);
        return requests.findByAssignedWorkerOrderByCreatedAtDesc(w).stream().map(this::toResponse).toList();
    }

    public RequestResponse workerRequest(Integer userId, Integer requestId) {
        Worker w = workerOf(userId);
        AssistanceRequest r = findRequest(requestId);
        if (r.getAssignedWorker() == null
                || !r.getAssignedWorker().getWorkerId().equals(w.getWorkerId()))
            throw new ApiException(HttpStatus.FORBIDDEN, "This request is not assigned to you");
        return toResponse(r);
    }

    // ================= Helpers =================

    private AssistanceRequest findRequest(Integer id) {
        return requests.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Request not found"));
    }

    private Center centerOf(Integer userId) {
        User u = users.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));
        return centers.findByUser(u)
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "No center linked to this account"));
    }

    private Worker workerOf(Integer userId) {
        User u = users.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));
        return workers.findByUser(u)
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "No worker linked to this account"));
    }

    private AssistanceRequest ownedByCenter(Integer userId, Integer requestId) {
        Center center = centerOf(userId);
        AssistanceRequest r = findRequest(requestId);
        if (r.getCenter() == null || !r.getCenter().getCenterId().equals(center.getCenterId()))
            throw new ApiException(HttpStatus.FORBIDDEN, "This request belongs to another center");
        return r;
    }

    private void requireStatus(AssistanceRequest r, RequestStatus expected) {
        if (r.getStatus() != expected)
            throw new ApiException(HttpStatus.CONFLICT,
                    "Request must be " + expected + " but it is " + r.getStatus());
    }

    private Center nearestCenter(BigDecimal lat, BigDecimal lng) {
        Center best = null;
        double bestDistance = Double.MAX_VALUE;
        for (Center c : centers.findAll()) {
            if (c.getLatitude() == null || c.getLongitude() == null) continue;
            double d = distanceKm(lat.doubleValue(), lng.doubleValue(),
                    c.getLatitude().doubleValue(), c.getLongitude().doubleValue());
            if (d < bestDistance) {
                bestDistance = d;
                best = c;
            }
        }
        if (best == null)
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "No service centers available");
        return best;
    }

    // Haversine: المسافة بين نقطتين بالكيلومتر
    private static double distanceKm(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.pow(Math.sin(dLat / 2), 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.pow(Math.sin(dLon / 2), 2);
        return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    private RequestResponse toResponse(AssistanceRequest r) {
        return new RequestResponse(
                r.getRequestId(),
                r.getStatus(),
                r.getServiceType(),
                r.getProblemDescription(),
                r.getCarInfo(),
                r.getLatitude(),
                r.getLongitude(),
                r.getAddress(),
                r.getDiagnosticOption() == null ? null : r.getDiagnosticOption().getOptionName(),
                r.getCustomer().getFullName(),
                r.getCustomer().getPhone(),
                r.getAssignedWorker() == null ? null : r.getAssignedWorker().getUser().getFullName(),
                r.getCreatedAt());
    }
}