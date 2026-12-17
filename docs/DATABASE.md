# SyncTask AI — Database Documentation

## 1. Database Overview

SyncTask AI uses MongoDB as its primary database and Mongoose as its Object Data Modeling (ODM) library.

MongoDB Atlas provides cloud-hosted database infrastructure.

The database stores user accounts, task information and subtask completion states.

## 2. Database Collections

The application uses two primary collections:

| Collection | Purpose                                             |
| ---------- | --------------------------------------------------- |
| users      | Stores user accounts and authentication information |
| tasks      | Stores user-specific tasks and embedded subtasks    |

## 3. Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ TASK : owns
    TASK ||--o{ SUBTASK : contains

    USER {
        ObjectId _id PK
        String name
        String email
        String password
    }

    TASK {
        ObjectId _id PK
        ObjectId user FK
        String title
        String description
        String priority
        String category
        String status
        Date dueDate
        Number minutes
        Array subtasks
        Date createdAt
        Date updatedAt
    }

    SUBTASK {
        String id
        String title
        Boolean completed
    }
```

The diagram represents logical relationships.

Subtasks are embedded inside task documents rather than stored in a separate collection.

## 4. User Collection

The users collection stores registered user accounts.

### Logical Schema

| Field    | Data Type | Purpose                |
| -------- | --------- | ---------------------- |
| \_id     | ObjectId  | Unique user identifier |
| name     | String    | User's display name    |
| email    | String    | Authentication email   |
| password | String    | Hashed password        |

### Example User Document

```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "Demo User",
  "email": "demo@example.com",
  "password": "<bcrypt-password-hash>"
}
```

The example is illustrative and does not contain actual credentials.

### User Security

- Passwords are hashed using bcrypt.
- Duplicate email registration is rejected.
- Authentication uses JWT tokens.
- User identifiers establish ownership of task documents.
- Password hashes must not be exposed through public API responses.

## 5. Task Collection

The tasks collection stores productivity tasks belonging to registered users.

### Logical Schema

| Field       | Data Type | Purpose                     |
| ----------- | --------- | --------------------------- |
| \_id        | ObjectId  | Unique task identifier      |
| user        | ObjectId  | Reference to the task owner |
| title       | String    | Task title                  |
| description | String    | Detailed task information   |
| priority    | String    | Task importance             |
| category    | String    | Task classification         |
| status      | String    | Current workflow state      |
| dueDate     | Date      | Task deadline               |
| minutes     | Number    | Estimated duration          |
| subtasks    | Array     | Embedded subtask objects    |
| createdAt   | Date      | Creation timestamp          |
| updatedAt   | Date      | Last modification timestamp |

### Supported Priorities

- Low
- Medium
- High

### Supported Categories

- Work
- Personal
- Learning
- Health

### Workflow Status Labels

- To Do
- In Progress
- Completed

Stored status values must match the Mongoose schema.

### Example Task Document

```json
{
  "_id": "507f1f77bcf86cd799439012",
  "user": "507f1f77bcf86cd799439011",
  "title": "Build REST API",
  "description": "Implement and test authenticated REST endpoints.",
  "priority": "High",
  "category": "Work",
  "status": "In Progress",
  "dueDate": "2026-12-25T00:00:00.000Z",
  "minutes": 120,
  "subtasks": [
    {
      "id": "f13c65bd-06de-4ed2-8732-73dc2a6ed710",
      "title": "Create API routes",
      "completed": true
    },
    {
      "id": "b9ed82da-19c4-44f0-b032-4c1642f89491",
      "title": "Implement controllers",
      "completed": false
    }
  ],
  "createdAt": "2026-12-17T09:00:00.000Z",
  "updatedAt": "2026-12-17T10:30:00.000Z"
}
```

ObjectId and Date values are represented as strings for readability in this JSON example.

## 6. Embedded Subtask Design

Subtasks are stored as embedded objects within their parent task document.

### Logical Schema

| Field     | Data Type | Purpose                  |
| --------- | --------- | ------------------------ |
| id        | String    | Subtask identifier       |
| title     | String    | Actionable subtask title |
| completed | Boolean   | Completion state         |

### Example

```json
{
  "id": "f13c65bd-06de-4ed2-8732-73dc2a6ed710",
  "title": "Implement authentication middleware",
  "completed": false
}
```

### Why Embedded Documents?

Subtasks are closely associated with their parent task and do not require an independent workspace.

Embedding provides the following advantages:

- Tasks and subtasks can be retrieved together.
- Fewer database queries are required.
- Parent-task deletion also removes embedded subtasks.
- Subtask progress can be calculated directly.
- No separate subtask collection is required.

### Trade-offs

Embedding may become less suitable if tasks contain extremely large numbers of subtasks or if subtasks require independent ownership and querying.

For the current application scope, embedded documents provide a straightforward and maintainable design.

## 7. Database Relationships

### User-to-Task Relationship

Relationship type: One-to-Many.

One user can own multiple tasks.

Each task belongs to one user.

The task document stores the owner's ObjectId in the user field.

### Task-to-Subtask Relationship

Relationship type: One-to-Many.

One task can contain multiple subtasks.

Subtasks are embedded within the parent task document.

## 8. Data Isolation and Authorization

The application enforces task ownership on the backend.

A user's identity is established through JWT authentication.

Task operations are restricted to documents belonging to that authenticated user.

Conceptual ownership query:

```javascript
Task.findOne({
  _id: taskId,
  user: authenticatedUserId,
});
```

The example demonstrates the ownership principle rather than reproducing an exact controller implementation.

Ownership checks protect:

- Individual task retrieval
- Task updates
- Task deletion
- Subtask completion updates

The frontend is not treated as the security boundary.

## 9. Data Validation

Mongoose schemas and backend request validation help maintain data consistency.

Validation covers areas such as:

- Required task information
- Supported priority values
- Supported category values
- Supported status values
- Valid task identifiers
- Estimated task duration
- Subtask completion values

Invalid requests are rejected before unauthorized or invalid changes are persisted.

## 10. AI-Generated Data

AI-generated descriptions and subtasks are returned to the frontend.

Generated content is not automatically persisted.

Users can review, edit or remove suggestions before saving the task.

When a task is saved, approved AI-generated content is stored using the existing task schema.

A separate AI-generated content collection is not required.

## 11. Productivity Analytics

Productivity metrics are calculated from the user's task documents.

Examples include:

- Total task count
- Completed task count
- Completion percentage
- Overdue tasks
- Estimated workload
- Category distribution
- Priority distribution
- Subtask completion percentage
- Weekly task creation activity

The current application does not require a separate analytics collection.

## 12. Database Security

The database security approach includes:

- Environment-based database credentials
- Password hashing
- Authenticated resource access
- Server-side task ownership checks
- Request validation
- Protected database connection configuration

MongoDB connection strings must never be committed to Git.

Production database credentials should use appropriate access permissions and network restrictions.

## 13. Indexing and Performance

MongoDB automatically indexes document identifiers.

Potential additional indexes for future optimization include:

```javascript
{ user: 1, createdAt: -1 }
```

```javascript
{ user: 1, status: 1 }
```

```javascript
{ user: 1, dueDate: 1 }
```

These are proposed optimization strategies, not a claim that the indexes are currently implemented.

Index selection should be based on actual query patterns and performance measurements.

## 14. Database Limitations

- Tasks belong to individual users rather than shared teams.
- Focus session history is not persisted.
- Recurring tasks are not currently supported.
- Analytics are calculated from current task data.
- Embedded subtasks are designed for bounded task sizes.

## 15. Future Database Enhancements

Potential additional collections include:

- FocusSessions
- Notifications
- Workspaces
- WorkspaceMembers
- ActivityLogs
- RecurringTasks

These could support collaborative workspaces, persistent productivity history, reminders and advanced reporting.

## 16. Conclusion

The database design prioritizes simplicity, user isolation, maintainability and efficient task retrieval.

MongoDB's document-oriented structure supports embedded subtasks while Mongoose provides structured data modeling for the application's core entities.
