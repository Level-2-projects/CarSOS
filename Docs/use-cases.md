# Use Case: Submit Assistance Request

## 1. Use Case Name
Submit Assistance Request

## 2. Primary Actor
Customer

## 3. Supporting Actors
CarSOS System, Service Provider

## 4. Goal
To allow the customer to submit a roadside assistance request by providing car information, problem description, and location to receive appropriate assistance.

## 5. Preconditions
- The customer must have an account.
- The customer must be logged in.
- The customer must have the required car information.

## 6. Postconditions
- The assistance request is saved successfully.
- The request status is set to `PENDING`.
- The new assistance request becomes available in the Service Provider's requests list.

## 7. Main Success Scenario
1. The customer logs in to the system.
2. The customer selects "Submit Assistance Request".
3. The system asks the customer to provide car information.
4. The customer enters the problem description.
5. The customer provides their current location.
6. The system optionally displays predefined diagnostic options.
7. The customer may select a diagnostic option if they do not know the exact cause of the problem.
8. The system validates the submitted information.
9. The system saves the assistance request.
10. The system sets the request status to `PENDING`.
11. The system makes the new request available in the Service Provider's requests list.
12. The system displays a confirmation message to the customer.

## 8. Alternative Flows
- If the customer enters incomplete information, the system displays an error message and asks for the missing information.
- If the customer does not know the exact cause of the problem, they can select an available diagnostic option.
- If the customer does not select a diagnostic option, the request can still be submitted using the problem description.
- If the location information is incomplete, the system asks the customer to provide the required location details.

## 9. Business Rules
- Every assistance request must belong to one customer.
- Every assistance request must include car information.
- Every assistance request must include problem description.
- Every assistance request must include location information.
- Diagnostic options are optional.
- A new assistance request must have a `PENDING` status.