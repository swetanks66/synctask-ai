# SyncTask AI — System Architecture

## 1. Architecture Overview

SyncTask AI follows a modular, three-tier client-server architecture.

The application is divided into three primary layers:

- Presentation Layer — React frontend
- Application Layer — Node.js and Express backend
- Data Layer — MongoDB

An external AI service provides intelligent task planning capabilities through Google Gemini.

## 2. High-Level Architecture

```mermaid
flowchart TD
    U[User] --> A[React Frontend]
    A --> B[Axios API Services]
    B --> C[Express REST API]
    C --> D[Authentication Middleware]
    D --> E[Request Validation]
    E --> F[Controllers]
    F --> G[Mongoose Models]
    G --> H[(MongoDB Atlas)]
    F --> I[AI Service]
    I --> J[Google Gemini]
    I --> K[Mock Generator]
```

## 3. Frontend Architecture

The frontend is built using React and Vite.

### Component Responsibilities

| Component    | Responsibility                           |
| ------------ | ---------------------------------------- |
| App          | Application routing                      |
| Dashboard    | Workspace state and task operations      |
| Sidebar      | Navigation and logout                    |
| Greeting     | Personalized welcome                     |
| StatsCard    | Task statistics                          |
| TaskList     | Task list presentation                   |
| TaskItem     | Individual task and subtask interactions |
| TaskForm     | Task creation, editing and AI generation |
| TaskFilters  | Search, filtering and sorting            |
| KanbanBoard  | Drag-and-drop task organization          |
| KanbanColumn | Status-based task grouping               |
| KanbanCard   | Draggable task representation            |
| Assistant    | Focus recommendations and timer          |
| Insights     | Productivity analytics                   |

### State Management

React hooks manage application and component state.

- useState manages component state.
- useEffect handles side effects and data fetching.
- useRef maintains mutable references and operation locks.
- Context API provides shared authentication state.

The dashboard maintains task data retrieved from the backend.

Task mutations update the interface using server-confirmed responses.

### API Service Layer

The frontend separates HTTP communication from presentation components.

| Service        | Responsibility                   |
| -------------- | -------------------------------- |
| api.js         | Shared Axios configuration       |
| taskService.js | Task CRUD and subtask operations |
| aiService.js   | AI generation requests           |

This separation reduces duplicated networking logic and improves maintainability.

## 4. Backend Architecture

The backend uses Node.js and Express to expose RESTful endpoints.

### Backend Layers

| Layer         | Responsibility                              |
| ------------- | ------------------------------------------- |
| Configuration | Database and environment configuration      |
| Routes        | HTTP endpoint definitions                   |
| Middleware    | Authentication and request validation       |
| Controllers   | Request processing and responses            |
| Models        | MongoDB document schemas                    |
| Services      | AI generation and supporting business logic |
| Utilities     | Reusable helper functions                   |

### Request Lifecycle

```mermaid
flowchart TD
    A[Incoming HTTP Request] --> B[Express Middleware]
    B --> C[Route Matching]
    C --> D[Authentication]
    D --> E[Input Validation]
    E --> F[Controller]
    F --> G[Database or AI Operation]
    G --> H[JSON Response]
```

Protected endpoints require authentication before accessing user-specific resources.

## 5. Authentication Architecture

SyncTask AI uses JWT-based authentication.

### Registration and Login Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant D as MongoDB

    U->>F: Submit login credentials
    F->>B: POST /api/auth/login
    B->>D: Find registered user
    D-->>B: User record
    B->>B: Verify password hash
    B->>B: Generate JWT
    B-->>F: Authentication response
    F-->>U: Open dashboard
```

Passwords are hashed using bcrypt before database storage.

JWT tokens authenticate subsequent protected requests.

### Authorization

Authentication verifies the identity of the requesting user.

Authorization determines whether that user is permitted to access a specific resource.

Every task belongs to an authenticated user.

Task queries and mutations enforce ownership on the backend.

This prevents one user from accessing or modifying another user's tasks.

## 6. Task Management Architecture

Task operations follow a client-server request-response model.

```mermaid
sequenceDiagram
    participant U as User
    participant F as React Dashboard
    participant A as Task API
    participant D as MongoDB

    U->>F: Create task
    F->>A: POST /api/tasks
    A->>A: Authenticate and validate
    A->>D: Save task
    D-->>A: Saved document
    A-->>F: Task response
    F-->>U: Update workspace
```

The same architecture supports:

- Task creation
- Task retrieval
- Task editing
- Task deletion
- Status updates
- Subtask completion

MongoDB acts as the persistent source of task data.

## 7. Kanban Architecture

The Kanban board groups tasks into three statuses:

- To Do
- In Progress
- Completed

Drag-and-drop interactions are implemented using Dnd Kit.

When a task moves between columns:

1. The destination status is identified.
2. The frontend sends a task update request.
3. The backend authenticates the user.
4. Task ownership and input are validated.
5. MongoDB stores the updated status.
6. The frontend updates the workspace.

The current implementation supports movement between status columns rather than persistent manual ordering within columns.

## 8. AI Integration Architecture

AI generation is implemented as a separate backend service.

Two generation modes are supported:

- Gemini mode
- Mock mode

```mermaid
flowchart TD
    A[Task Form] --> B[AI API Request]
    B --> C[JWT Authentication]
    C --> D[Rate Limiting]
    D --> E[Input Validation]
    E --> F[AI Service]
    F --> G{AI Mode}
    G -->|Gemini| H[Google Gemini API]
    G -->|Mock| I[Local Mock Generator]
    H --> J[Response Validation]
    I --> J
    J --> K[Return Generated Content]
    K --> L[Editable Task Form]
```

### AI Description Generation

The service uses task information such as title, category and priority to generate a relevant task description.

### AI Subtask Generation

The service uses task information to generate actionable steps.

Generated subtasks are validated and duplicate suggestions are filtered.

Existing subtasks and their completion states are preserved when new suggestions are added.

### AI Security

- API credentials remain on the backend.
- AI endpoints require authentication.
- Requests are limited to 10 per minute per authenticated user.
- Generated responses are validated.
- External service failures are handled gracefully.
- Generated content remains editable before saving.

Mock mode allows reviewers to evaluate the application without requiring Gemini credentials.

## 9. Focus Engine

The Focus Engine is a deterministic recommendation system.

It is independent of the Gemini AI service.

### Scoring Algorithm

| Condition       | Score |
| --------------- | ----: |
| High priority   |    30 |
| Medium priority |    20 |
| Low priority    |    10 |
| Overdue         |    50 |
| Due today       |    40 |
| In progress     |    15 |

Completed tasks are excluded from recommendations.

Eligible tasks are scored according to their attributes.

The highest-scoring task is recommended to the user.

This approach provides explainable recommendations without external AI requests.

## 10. Focus Timer

The focus timer provides configurable work sessions.

Available durations:

- 15 minutes
- 25 minutes
- 50 minutes

The timer uses timestamp-based calculations to reduce countdown drift.

Users can start, pause, resume and reset sessions.

Focus session state is maintained locally and is not currently persisted to MongoDB.

## 11. Analytics Architecture

Productivity analytics are calculated on the frontend using authenticated task data.

The analytics utility processes task information to derive:

- Total tasks
- Completed tasks
- Completion percentage
- Estimated workload
- Weekly task creation activity
- Status distribution
- Category distribution
- Priority distribution
- Overdue tasks
- Subtask completion

Recharts provides visual representations of the calculated metrics.

This approach avoids additional analytics API requests for the current application scope.

## 12. Responsive Architecture

The desktop workspace uses three primary regions:

- Navigation sidebar
- Main task workspace
- Productivity assistant

Independent scrolling improves usability on desktop screens.

Smaller screens use responsive layouts and collapsible navigation.

The Kanban board supports horizontal scrolling within its workspace.

## 13. Error Handling

The application handles errors across multiple layers.

### Frontend

- Loading indicators
- Form validation
- API error messages
- AI generation errors
- Retry support for task loading
- Operation locking to prevent duplicate requests

### Backend

- Authentication failures
- Invalid request data
- Invalid task identifiers
- Missing or unauthorized resources
- Rate limit violations
- Database errors
- External AI service failures
- Centralized error handling

## 14. Security Architecture

The application implements:

- Password hashing
- JWT authentication
- Resource ownership validation
- Protected API routes
- Request validation
- Helmet security headers
- Configurable CORS
- JSON request size limits
- AI endpoint rate limiting
- Environment-based credential management

Sensitive credentials must never be committed to version control.

## 15. Scalability and Trade-offs

The current architecture is designed for a personal productivity application.

### Current Decisions

- Embedded subtasks simplify parent-task operations.
- Client-side analytics reduce backend complexity.
- In-memory rate limiting avoids additional infrastructure.
- Modular services improve maintainability.
- Mock AI mode simplifies local development and evaluation.

### Potential Improvements

- Redis-backed distributed rate limiting
- Server-side pagination
- Database indexing based on query patterns
- Automated integration tests
- Background processing for long-running operations
- Persistent focus session history
- Collaborative workspaces
- Centralized monitoring and logging

## 16. Conclusion

SyncTask AI combines modular full-stack architecture, persistent task management, authenticated resource access, AI-assisted planning and productivity analytics.

The architecture prioritizes maintainability, security, usability and extensibility.
