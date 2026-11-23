  # Use Case: Submit Assistance Request

## 1. Use Case Name
Submit Assistance Request

## 2. Primary Actor
Customer

## 3. Supporting Actors
Service Provider, Car SOS System

## 4. Goal
To allow the customer to request roadside assistance when their vehicle has a problem.

## 5. Preconditions
- The customer must have an account.
- The customer must be logged in.
- The customer must have a vehicle registered in the system.

## 6. Postconditions
- The assistance request is saved successfully.
- The request status is set to Pending.
- The service provider is notified about the new request.

## 7. Main Success Scenario
1. The customer logs in to the system.
2. The customer selects "Submit Assistance Request".
3. The system asks the customer to select the breakdown type.
4. The customer describes the vehicle problem.
5. The customer provides their current location.
6. The system validates the submitted information.
7. The system saves the assistance request.
8. The system sets the request status to Pending.
9. The system notifies the service provider.
10. The system displays a confirmation message to the customer.

## 8. Alternative Flows
- If the customer enters incomplete information, the system displays an error message and asks for the missing information.
- If the customer does not know the problem type, the customer can choose the option "Unknown Problem".
- If the location cannot be provided, the system asks the customer to enter the location manually.

## 9. Business Rules
- Every assistance request must belong to one customer.
- Every assistance request must be linked to one vehicle.
- A new assistance request must have a Pending status.
- The customer must provide a location before submitting the request.