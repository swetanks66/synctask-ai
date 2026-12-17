# SyncTask AI — REST API Documentation

## 1. Overview

SyncTask AI exposes REST API endpoints for authentication, task management, subtask management and AI-assisted task planning.

The API uses JSON for request and response data.

### Base URL

Local development:

```text
http://localhost:5001/api
```

### Request Headers

```http
Content-Type: application/json
```

Protected endpoints additionally require:

```http
Authorization: Bearer <jwt-token>
```

All example identifiers, credentials and tokens in this documentation are illustrative.

---

## 2. Endpoint Summary

| Method | Endpoint                       | Authentication |
| ------ | ------------------------------ | -------------- |
| POST   | /auth/register                 | No             |
| POST   | /auth/login                    | No             |
| GET    | /auth/me                       | Yes            |
| GET    | /tasks                         | Yes            |
| POST   | /tasks                         | Yes            |
| GET    | /tasks/:id                     | Yes            |
| PATCH  | /tasks/:id                     | Yes            |
| DELETE | /tasks/:id                     | Yes            |
| PATCH  | /tasks/:id/subtasks/:subtaskId | Yes            |
| POST   | /ai/description                | Yes            |
| POST   | /ai/subtasks                   | Yes            |

---

## 3. Authentication API

### 3.1 Register User

**POST /api/auth/register**

Creates a new user account.

#### Request Body

```json
{
  "name": "Demo User",
  "email": "demo@example.com",
  "password": "DemoPassword123!"
}
```

#### Expected Outcome

- Creates a user account.
- Hashes the password before storage.
- Returns an authentication response.

#### Expected Status Codes

| Status | Description               |
| ------ | ------------------------- |
| 201    | User created              |
| 400    | Invalid registration data |
| 500    | Internal server error     |

Duplicate email registration is rejected.

---

### 3.2 Login User

**POST /api/auth/login**

Authenticates an existing user.

#### Request Body

```json
{
  "email": "demo@example.com",
  "password": "DemoPassword123!"
}
```

#### Expected Outcome

- Validates user credentials.
- Generates a JWT for authenticated requests.
- Returns user authentication information.

#### Expected Status Codes

| Status | Description               |
| ------ | ------------------------- |
| 200    | Authentication successful |
| 400    | Invalid request data      |
| 401    | Invalid credentials       |
| 500    | Internal server error     |

---

### 3.3 Get Current User

**GET /api/auth/me**

Returns information about the authenticated user.

#### Headers

```http
Authorization: Bearer <jwt-token>
```

#### Expected Status Codes

| Status | Description                       |
| ------ | --------------------------------- |
| 200    | User information retrieved        |
| 401    | Missing or invalid authentication |
| 500    | Internal server error             |

---

## 4. Task API

All task endpoints require authentication.

Task access is restricted to the authenticated owner.

### Task Fields

| Field       | Type   | Description         |
| ----------- | ------ | ------------------- |
| title       | String | Task name           |
| description | String | Task details        |
| priority    | String | Task priority       |
| category    | String | Task category       |
| status      | String | Current task status |
| dueDate     | Date   | Task deadline       |
| minutes     | Number | Estimated duration  |
| subtasks    | Array  | Embedded subtasks   |

### Supported Values

Priority:

- Low
- Medium
- High

Category:

- Work
- Personal
- Learning
- Health

Status labels:

- To Do
- In Progress
- Completed

Status values must match the backend schema.

---

### 4.1 Create Task

**POST /api/tasks**

Creates a task belonging to the authenticated user.

#### Example Request

```json
{
  "title": "Prepare for technical interview",
  "description": "Revise JavaScript, React and REST API concepts.",
  "priority": "High",
  "category": "Learning",
  "status": "To Do",
  "dueDate": "2026-12-25",
  "minutes": 60,
  "subtasks": [
    {
      "id": "f13c65bd-06de-4ed2-8732-73dc2a6ed710",
      "title": "Revise JavaScript fundamentals",
      "completed": false
    }
  ]
}
```

#### Expected Outcome

The task is validated, associated with the authenticated user and stored in MongoDB.

The response contains the created task.

#### Expected Status Codes

| Status | Description           |
| ------ | --------------------- |
| 201    | Task created          |
| 400    | Invalid task data     |
| 401    | Unauthorized          |
| 500    | Internal server error |

---

### 4.2 Get All Tasks

**GET /api/tasks**

Retrieves tasks belonging to the authenticated user.

#### Example Response Structure

```json
{
  "tasks": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Prepare for technical interview",
      "description": "Revise JavaScript and React.",
      "priority": "High",
      "category": "Learning",
      "status": "To Do",
      "dueDate": "2026-12-25T00:00:00.000Z",
      "minutes": 60,
      "subtasks": []
    }
  ]
}
```

Additional document fields may be included in the actual response.

#### Expected Status Codes

| Status | Description           |
| ------ | --------------------- |
| 200    | Tasks retrieved       |
| 401    | Unauthorized          |
| 500    | Internal server error |

Search, filtering and sorting are currently handled on the frontend.

---

### 4.3 Get Single Task

**GET /api/tasks/:id**

Retrieves a specific task owned by the authenticated user.

#### Example

```http
GET /api/tasks/507f1f77bcf86cd799439011
```

#### Expected Status Codes

| Status | Description                    |
| ------ | ------------------------------ |
| 200    | Task retrieved                 |
| 400    | Invalid task identifier        |
| 401    | Unauthorized                   |
| 404    | Task not found or inaccessible |
| 500    | Internal server error          |

---

### 4.4 Update Task

**PATCH /api/tasks/:id**

Updates selected task fields.

#### Example Request

```json
{
  "title": "Prepare for full-stack interview",
  "priority": "High",
  "minutes": 90
}
```

#### Status Update Example

```json
{
  "status": "In Progress"
}
```

The Kanban board uses this endpoint when moving tasks between status columns.

#### Expected Status Codes

| Status | Description                        |
| ------ | ---------------------------------- |
| 200    | Task updated                       |
| 400    | Invalid identifier or request data |
| 401    | Unauthorized                       |
| 404    | Task not found or inaccessible     |
| 500    | Internal server error              |

---

### 4.5 Delete Task

**DELETE /api/tasks/:id**

Deletes a task belonging to the authenticated user.

#### Expected Status Codes

| Status | Description                    |
| ------ | ------------------------------ |
| 200    | Task deleted                   |
| 400    | Invalid task identifier        |
| 401    | Unauthorized                   |
| 404    | Task not found or inaccessible |
| 500    | Internal server error          |

---

## 5. Subtask API

### 5.1 Update Subtask Completion

**PATCH /api/tasks/:id/subtasks/:subtaskId**

Updates the completion state of an embedded subtask.

#### Example Request

```json
{
  "completed": true
}
```

#### Expected Outcome

- Validates the parent task identifier.
- Authenticates the requesting user.
- Verifies task ownership.
- Updates the specified subtask.
- Returns the updated parent task.

#### Expected Status Codes

| Status | Description               |
| ------ | ------------------------- |
| 200    | Subtask updated           |
| 400    | Invalid request data      |
| 401    | Unauthorized              |
| 404    | Task or subtask not found |
| 500    | Internal server error     |

---

## 6. AI Generation API

AI endpoints support Gemini and mock generation modes.

Both modes use the same API interface.

All AI endpoints require JWT authentication.

### 6.1 Generate Task Description

**POST /api/ai/description**

Generates a task description using the supplied task information.

#### Request Body

```json
{
  "title": "Learn TypeScript generics",
  "category": "Learning",
  "priority": "High"
}
```

#### Example Response

```json
{
  "success": true,
  "message": "Task description generated",
  "description": "Study generic functions, interfaces and constraints. Practice reusable type-safe implementations using practical TypeScript examples.",
  "mode": "gemini"
}
```

The generated text and response message are illustrative.

---

### 6.2 Generate Subtasks

**POST /api/ai/subtasks**

Generates actionable subtasks based on task information.

#### Request Body

```json
{
  "title": "Learn TypeScript generics",
  "description": "Practice reusable and type-safe functions.",
  "category": "Learning",
  "priority": "High"
}
```

#### Example Response

```json
{
  "success": true,
  "message": "Subtasks generated",
  "subtasks": [
    "Review generic type parameters",
    "Implement a generic function",
    "Create a generic interface",
    "Practice generic constraints",
    "Build a reusable API response type"
  ],
  "mode": "gemini"
}
```

Generated subtasks are returned as strings.

The frontend converts these suggestions into editable subtask objects with unique identifiers and completion states.

---

### 6.3 AI Input Validation

| Field       | Validation                        |
| ----------- | --------------------------------- |
| title       | Required, maximum 100 characters  |
| description | Optional, maximum 2000 characters |
| category    | Supported category value          |
| priority    | Supported priority value          |

### AI Output Validation

- Description must be a non-empty string.
- Generated descriptions are limited to 600 characters.
- Subtask generation returns between 4 and 7 valid suggestions.
- Subtask titles are limited to 120 characters.
- Duplicate suggestions are filtered.

### 6.4 AI Rate Limiting

AI endpoints are limited to 10 requests per minute per authenticated user.

The limit is shared across both AI generation endpoints.

#### Rate Limit Response

HTTP 429

```json
{
  "success": false,
  "message": "Too many AI requests. Please try again after one minute."
}
```

### 6.5 AI Status Codes

| Status | Description                     |
| ------ | ------------------------------- |
| 200    | Generation successful           |
| 400    | Invalid input                   |
| 401    | Unauthorized                    |
| 429    | Rate limit exceeded             |
| 500    | AI generation or server failure |

AI failures do not automatically switch the application to mock mode.

The generation mode is configured through backend environment variables.

---

## 7. HTTP Status Codes

| Status | Meaning                            |
| ------ | ---------------------------------- |
| 200    | Successful request                 |
| 201    | Resource created                   |
| 400    | Invalid request                    |
| 401    | Authentication required or invalid |
| 404    | Resource not found or inaccessible |
| 429    | Too many requests                  |
| 500    | Internal server error              |

---

## 8. Error Handling

The backend uses request validation and centralized error handling.

A typical error response contains an operation failure indicator and a readable message.

Example:

```json
{
  "success": false,
  "message": "Invalid request"
}
```

Exact messages depend on the endpoint and validation failure.

Internal errors should not expose sensitive credentials or implementation details.

---

## 9. Authorization and Data Isolation

Task ownership is enforced on the backend.

For example:

1. User A creates a task.
2. User B authenticates using a separate account.
3. User B attempts to retrieve User A's task.
4. The backend rejects the request with HTTP 404.

The same ownership principle applies to task updates and deletion.

Returning HTTP 404 avoids unnecessarily revealing whether another user's private task exists.

---

## 10. Testing with Postman

Create a Postman environment containing:

| Variable  | Example                         |
| --------- | ------------------------------- |
| baseUrl   | http://localhost:5001/api       |
| token     | JWT returned after login        |
| taskId    | ID returned after task creation |
| subtaskId | ID of an embedded subtask       |

### Recommended Testing Sequence

1. Register a new user.
2. Login using the registered credentials.
3. Copy the returned JWT into the token variable.
4. Retrieve the current user.
5. Create a task.
6. Retrieve all tasks.
7. Retrieve the created task.
8. Update the task.
9. Update subtask completion.
10. Generate an AI description.
11. Generate AI subtasks.
12. Delete the task.
13. Verify unauthorized requests are rejected.
14. Verify cross-user task access is rejected.
15. Verify AI rate limiting.

Use Bearer Token authorization for protected endpoints.

---

## 11. API Design Decisions

- RESTful resource-based endpoint naming.
- PATCH requests for partial task updates.
- JWT authentication for protected resources.
- Backend-enforced task ownership.
- Embedded subtasks managed through parent tasks.
- Separate AI generation endpoints.
- Consistent AI interfaces for Gemini and mock modes.
- Centralized error handling.
- Rate limiting for external AI operations.

---

## 12. Future API Improvements

- API versioning
- Pagination
- Server-side filtering and sorting
- OpenAPI and Swagger documentation
- Automated API integration tests
- Distributed rate limiting
- Persistent focus session endpoints
