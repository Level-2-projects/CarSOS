package com.carsos.carsos.controller;

import com.carsos.carsos.dto.Dtos.RequestResponse;
import com.carsos.carsos.service.RequestService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/worker")
public class WorkerController {

    private final RequestService service;

    public WorkerController(RequestService service) {
        this.service = service;
    }

    @GetMapping("/requests")
    public List<RequestResponse> list(@RequestAttribute("userId") Integer userId) {
        return service.workerRequests(userId);
    }

    @GetMapping("/requests/{id}")
    public RequestResponse get(@RequestAttribute("userId") Integer userId,
                               @PathVariable("id") Integer id) {
        return service.workerRequest(userId, id);
    }
}
