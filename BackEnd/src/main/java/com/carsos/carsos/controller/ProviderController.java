package com.carsos.carsos.controller;

import com.carsos.carsos.dto.Dtos.*;
import com.carsos.carsos.service.RequestService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/provider")
public class ProviderController {

    private final RequestService service;

    public ProviderController(RequestService service) {
        this.service = service;
    }

    @GetMapping("/requests")
    public List<RequestResponse> list(@RequestAttribute("userId") Integer userId) {
        return service.providerRequests(userId);
    }

    @GetMapping("/requests/{id}")
    public RequestResponse get(@RequestAttribute("userId") Integer userId,
                               @PathVariable("id") Integer id) {
        return service.providerRequest(userId, id);
    }

    @PatchMapping("/requests/{id}/accept")
    public RequestResponse accept(@RequestAttribute("userId") Integer userId,
                                  @PathVariable("id") Integer id) {
        return service.accept(userId, id);
    }

    @PatchMapping("/requests/{id}/reject")
    public RequestResponse reject(@RequestAttribute("userId") Integer userId,
                                  @PathVariable("id") Integer id) {
        return service.reject(userId, id);
    }

    @GetMapping("/workers")
    public List<WorkerResponse> workers(@RequestAttribute("userId") Integer userId) {
        return service.centerWorkers(userId);
    }

    @PatchMapping("/requests/{id}/assign")
    public RequestResponse assign(@RequestAttribute("userId") Integer userId,
                                  @PathVariable("id") Integer id,
                                  @Valid @RequestBody AssignDto dto) {
        return service.assign(userId, id, dto.workerId());
    }
}