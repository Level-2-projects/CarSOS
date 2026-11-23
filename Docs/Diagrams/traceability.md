# Requirements Traceability

This document maps the main CarSOS system requirements to their related UML diagrams and use case descriptions.

| ID | Requirement | Use Case Diagram | Domain Class Diagram | Use Case Description |
|---|---|---|---|---|
| R1 | Customer Registration and Login | Register Account, Login | Customer | Not covered |
| R2 | Submit Roadside Assistance Request | Submit Assistance Request | Customer, AssistanceRequest, Vehicle | Submit Assistance Request |
| R3 | Provide Customer Location | Provide Location | AssistanceRequest | Submit Assistance Request |
| R4 | Diagnose Vehicle Problem | Diagnose Problem | AssistanceRequest | Submit Assistance Request |
| R5 | Track Assistance Request | Track Request | AssistanceRequest | Not covered |
| R6 | Review and Manage Requests | Review Request, Accept Request, Reject Request | CenterEmployee, AssistanceRequest | Not covered |
| R7 | Assign Service Provider | Assign Service Provider | CenterEmployee, ServiceProvider, AssistanceRequest | Not covered |
| R8 | Handle Assigned Requests | View Assigned Request, Update Request Status | ServiceProvider, Worker, AssistanceRequest | Not covered |
| R9 | Manage Users and Providers | Manage Users, Manage Providers | Admin, Customer, ServiceProvider | Not covered |
| R10 | Rate Completed Service | Not shown | Customer, Rating, AssistanceRequest | Not covered |

## Notes
- The Use Case Diagram represents the main interactions between actors and the CarSOS system.
- The Domain Class Diagram represents the main entities and their relationships.
- The Use Case Description explains the Submit Assistance Request process in detail.
- Requirements should be reviewed against the final approved project User Stories.