# CarSOS - API Integration Documentation

## 1. Purpose

This document describes the proposed REST API integration between the CarSOS frontend and backend.

The APIs support user authentication, roadside assistance request submission, request management, service provider interactions, and administrative monitoring.

## 2. Communication Overview

- Architecture: Client-Server
- API Style: REST
- Data Format: JSON
- Communication Protocol: HTTP / HTTPS
- HTTP Methods: GET, POST, PATCH

The frontend sends API requests to the backend, which validates requests, processes business logic, interacts with the database, and returns responses.

## 3. API Endpoints

### 3.1 Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Authenticate a user |

### 3.2 Driver

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/requests | Submit a roadside assistance request |
| GET | /api/requests/my-requests | Retrieve the driver's requests |
| GET | /api/requests/{id} | Retrieve a specific request |
| PATCH | /api/requests/{id}/cancel | Cancel an eligible request |

### 3.3 Service Provider

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/provider/requests | View available assistance requests |
| PATCH | /api/requests/{id}/accept | Accept a request |
| PATCH | /api/requests/{id}/reject | Reject a request |
| PATCH | /api/requests/{id}/status | Update assistance status |

### 3.4 Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/admin/requests | Monitor assistance requests |
| GET | /api/admin/users | View registered users |
| GET | /api/admin/providers | View service providers |

## 4. Assistance Request Data

An assistance request may contain the following fields:

| Field | Description |
|---|---|
| request_id | Unique request identifier |
| driver_id | ID of the requesting driver |
| breakdown_type | Type of vehicle breakdown |
| location | Breakdown location |
| status | Current request status |
| provider_id | Assigned service provider ID, if assigned |
| created_at | Request creation date and time |

## 5. Request Statuses

The proposed request statuses are:

- Pending
- Accepted
- In Progress
- Completed
- Cancelled
- Rejected

## 6. Example Request

POST /api/requests

{
  "breakdown_type": "Flat Tire",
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

1. The driver submits an assistance request through the frontend.
2. The frontend sends the request data to the backend API.
3. The backend validates the submitted data.
4. The backend stores the request in the database.
5. The backend returns a response to the frontend.
6. Available service providers retrieve or receive notification of requests.
7. A service provider accepts or rejects a request.
8. The backend updates the request information and status.
9. The driver retrieves and tracks the request status.
10. The service provider updates the status until the assistance is completed.

## 9. Security Considerations

- Authentication is required for protected operations.
- Authorization should restrict operations based on user roles.
- Input validation should be performed on the backend.
- HTTPS should be used to protect data in transit.
- Location information should be handled securely.

## 10. Notes

- The endpoints documented here are proposed endpoints.
- Actual endpoint names and implementation may change during development.
- The API design is intended to support the proposed CarSOS functionalities.