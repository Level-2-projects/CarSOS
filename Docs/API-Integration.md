[12/8/2026 12:14 PM] Shahd: # CarSOS - API Integration Documentation

## 1. Purpose

This document describes the REST API integration between the CarSOS frontend and backend.

The APIs support the main system functionalities defined in the CarSOS user stories:

- Customer registration and login.
- Assistance request submission.
- Selecting predefined diagnostic options.
- Reviewing incoming requests by car maintenance centers.
- Accepting or rejecting assistance requests.
- Assigning workers to accepted requests.
- Viewing assigned requests by workers.

## 2. Communication Overview

- Architecture: Client-Server
- API Style: REST
- Data Format: JSON
- Communication Protocol: HTTP / HTTPS
- HTTP Methods: GET, POST, PATCH

The frontend communicates with the backend through REST APIs.

The backend validates incoming requests, applies business logic, interacts with the database, and returns responses to the frontend.

## 3. API Endpoints

### 3.1 Customer Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a new customer account |
| POST | /api/auth/login | Authenticate a customer |

### 3.2 Diagnostic Options

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/diagnostic-options | Retrieve predefined car problem options |

### 3.3 Customer

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/requests | Submit a new assistance request |

### 3.4 Car Maintenance Center

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/center/requests | View incoming assistance requests |
| PATCH | /api/center/requests/{id}/accept | Accept an assistance request |
| PATCH | /api/center/requests/{id}/reject | Reject an assistance request |
| POST | /api/center/requests/{id}/assign-worker | Assign a worker to an accepted request |

### 3.5 Worker

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/worker/assigned-requests | View requests assigned to the worker |

## 4. Assistance Request Data

An assistance request may contain the following fields:

| Field | Description |
|---|---|
| request_id | Unique request identifier |
| customer_id | ID of the requesting customer |
| problem_details | Description of the car problem |
| diagnostic_option_id | Selected diagnostic option, if applicable |
| location | Customer's breakdown location |
| status | Current request status |
| center_id | ID of the car maintenance center handling the request |
| assigned_worker_id | ID of the assigned worker, if assigned |
| created_at | Request creation date and time |

## 5. Request Statuses

The request statuses used in the defined workflow are:

- Pending
- Accepted
- Rejected

A request starts with Pending status.

The car maintenance center can accept or reject the request.

A worker can only be assigned after the center accepts the request.

## 6. Example Request

POST /api/requests

{
  "problem_details": "The car engine is not starting",
  "diagnostic_option_id": null,
  "location": {
    "latitude": 31.0000,
    "longitude": 30.0000
  }
}

## 7. Example Response

{
  "request_id": 101,
  "status": "Pending",
  "message": "Assistance request submitted successfully."
}

## 8. Integration Flow

1. The customer registers an account or logs in.
2. The customer submits an assistance request with problem details and location.
3. If the customer does not know the exact cause, predefined diagnostic options can be retrieved and selected.
4. The frontend sends the request data to the backend.
5. The backend validates the submitted data and saves the request in the database.
6. The car maintenance center retrieves and reviews incoming assistance requests.
7. The center accepts or rejects the request.
8. If accepted, the center assigns an appropriate worker.
9. The worker retrieves and views the requests assigned to them, including problem details and customer location.

## 9. Security Considerations
[12/8/2026 12:14 PM] Shahd: - Authentication is required for protected operations.
- Authorization restricts operations based on user roles.
- Customers can submit their own assistance requests.
- Car maintenance centers can review and manage incoming requests.
- Workers can view their assigned requests.
- Input validation must be performed on the backend.
- HTTPS should be used to protect data in transit.
- Customer location information should be handled securely.

## 10. Notes

- The endpoints documented here are proposed endpoints based on the approved user stories.
- Actual endpoint names and implementation details may be adjusted during development without changing the defined system requirements.
- The system supports three roles: Customer, Service Provider (Car Maintenance Center), and Worker.
- Worker assignment is performed by the car maintenance center after accepting a request.