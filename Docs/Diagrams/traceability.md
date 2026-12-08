# Requirements Traceability

This document maps the 8 approved CarSOS User Stories to their related UML diagrams and use case descriptions.

| ID | Requirement | User Story | Use Case Diagram | Domain Class Diagram | Use Case Description |
|---|---|---|---|---|---|
| R1 | Customer Registration | US-01 | Register Account | Customer | Not covered |
| R2 | Customer Login | US-02 | Login | Customer | Not covered |
| R3 | Submit Assistance Request | US-03 | Submit Assistance Request | Customer, AssistanceRequest | Submit Assistance Request |
| R4 | Select Problem from Diagnostic Options | US-04 | Select Problem from Diagnostic Options | AssistanceRequest, DiagnosticOption | Submit Assistance Request |
| R5 | Review Assistance Requests | US-05 | Review Assistance Requests | ServiceProvider, AssistanceRequest | Not covered |
| R6 | Accept or Reject Request | US-06 | Accept Request, Reject Request | ServiceProvider, AssistanceRequest | Not covered |
| R7 | Assign Worker | US-07 | Assign Worker | ServiceProvider, Worker, AssistanceRequest | Not covered |
| R8 | View Assigned Request | US-08 | View Assigned Request | Worker, AssistanceRequest | Not covered |

## Notes

- The Use Case Diagram represents the main interactions between Customer, Service Provider, and Worker.
- The Domain Class Diagram represents the main system entities and their relationships.
- The Submit Assistance Request Use Case Description explains the request submission process in detail.
- Diagnostic options are optional.
- New assistance requests have the PENDING status.
- Service Providers review requests, accept or reject them, and assign Workers.
- Workers can view their assigned requests.
- All requirements are based on the 8 approved CarSOS User Stories.