package com.carsos.carsos.controller;

import com.carsos.carsos.dto.Dtos.*;
import com.carsos.carsos.model.DiagnosticOption;
import com.carsos.carsos.service.RequestService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CustomerController {

    private final RequestService service;

    public CustomerController(RequestService service) {
        this.service = service;
    }

    @GetMapping("/diagnostic-options")
    public List<DiagnosticOption> diagnosticOptions() {
        return service.diagnosticOptions();
    }

    @PostMapping("/requests")
    @ResponseStatus(HttpStatus.CREATED)
    public RequestResponse create(@RequestAttribute("userId") Integer userId,
                                  @Valid @RequestBody CreateRequestDto dto) {
        return service.create(userId, dto);
    }
}
