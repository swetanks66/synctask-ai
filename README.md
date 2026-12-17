# SyncTask AI — frontend starter

# SyncTask AI

### Intelligent Task & Productivity Management

Developed by **Swetank Kumar**

SyncTask AI is a full-stack productivity management application that combines task organization, AI-assisted planning, productivity analytics and focused work sessions in a single personal workspace.

The application helps users transform ideas into actionable tasks, organize priorities, manage deadlines and monitor their progress.

Developed as part of the Graduate Software Engineer Trainee — Full-Stack & AI Engineering practical assignment for SyncSaS Technologies.

---

## Key Features

### Task Management

- Create, view, update and delete tasks
- Organize tasks by priority, category and status
- Set deadlines and estimated durations
- Search, filter and sort tasks
- Create and manage interactive subtasks
- Track subtask completion progress

### AI-Powered Task Planning

- Generate task descriptions using Google Gemini
- Generate actionable subtasks from task requirements
- Edit generated content before saving
- Preserve existing subtasks during AI generation
- Loading states and error handling
- Mock AI mode for development without an API key

### Kanban Workspace

- Drag-and-drop task management
- To Do, In Progress and Completed columns
- Persistent task status updates
- Responsive board layout

### Productivity Insights

- Task completion statistics
- Weekly task creation activity
- Status distribution
- Category and priority breakdown
- Overdue task tracking
- Estimated workload
- Subtask completion analytics

### Focus Engine

A custom rule-based recommendation engine that evaluates unfinished tasks using priority, deadlines and current task status.

| Condition       | Score |
| --------------- | ----: |
| High priority   |   +30 |
| Medium priority |   +20 |
| Low priority    |   +10 |
| Overdue         |   +50 |
| Due today       |   +40 |
| In progress     |   +15 |

The task with the highest score is recommended as the next action.

### Sync Focus

- 15, 25 and 50-minute focus presets
- Task-specific focus sessions
- Start, pause, resume and reset controls
- Timestamp-based countdown
- Session progress indicator

### Authentication and Security

- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- Protected frontend routes
- Protected REST API endpoints
- User-specific task ownership
- Request validation
- AI endpoint rate limiting
- Environment-based configuration

---

## Application Screenshots

### Desktop Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Authentication

![Login](docs/screenshots/login.png)

![Registration](docs/screenshots/register.png)

### Kanban Board

![Kanban Board](docs/screenshots/kanban.png)

### Gemini AI Integration

![AI Generation](docs/screenshots/ai-generation.png)

### Productivity Insights

![Insights](docs/screenshots/insights.png)

### Mobile Workspace

![Mobile Dashboard](docs/screenshots/mobile.png)

![Mobile Navigation](docs/screenshots/mobile-navigation.png)

---

## Technology Stack

### Frontend

| Technology   | Purpose                          |
| ------------ | -------------------------------- |
| React        | Component-based user interface   |
| Vite         | Development and production build |
| JavaScript   | Application logic                |
| Tailwind CSS | Responsive styling               |
| React Router | Client-side routing              |
| Axios        | API communication                |
| Recharts     | Productivity visualizations      |
| Dnd Kit      | Kanban drag-and-drop             |
| Lucide React | Interface icons                  |

### Backend

| Technology         | Purpose                  |
| ------------------ | ------------------------ |
| Node.js            | JavaScript runtime       |
| Express.js         | REST API framework       |
| MongoDB            | Database                 |
| Mongoose           | Database modeling        |
| JWT                | Authentication           |
| bcrypt             | Password hashing         |
| Helmet             | HTTP security headers    |
| Express Rate Limit | AI request rate limiting |

### Artificial Intelligence

- Google Gemini API
- Google Gen AI SDK
- Structured JSON responses
- Mock generation service

### Development Tools

- Git
- GitHub
- Visual Studio Code
- Postman
- MongoDB Atlas
- npm

---

## System Architecture

```mermaid
flowchart TD
    A[React User Interface] --> B[Axios API Services]
    B --> C[Express REST API]
    C --> D[Authentication Middleware]
    D --> E[Request Validation]
    E --> F[Controllers]
    F --> G[Mongoose Models]
    G --> H[(MongoDB Atlas)]
    F --> I[AI Service]
    I --> J[Google Gemini API]
    I --> K[Mock AI Generator]
```

The application follows a modular client-server architecture with separation between presentation, API communication, authentication, business logic and database operations.

---

## Project Structure

```text
synctask-ai/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── Dashboard.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   ├── test-ai.js
│   └── package.json
│
├── docs/
│   ├── screenshots/
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── DATABASE.md
│   └── TESTING.md
│
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 20 or later
- npm
- Git
- MongoDB Atlas account or compatible MongoDB instance
- Google Gemini API key (optional when using mock mode)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd synctask-ai
```

### 2. Configure the Backend

```bash
cd server
npm install
cp .env.example .env
```

Update the environment variables in `server/.env`.

```env
PORT=5001
NODE_ENV=development
CLIENT_URL=http://localhost:5173

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=1d

AI_MODE=mock
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
```

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5001
```

### 3. Configure the Frontend

Open a separate terminal.

```bash
cd client
npm install
cp .env.example .env
```

Configure the backend API URL according to the variables in `client/.env.example`.

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## AI Configuration

SyncTask AI supports two generation modes.

### Mock Mode

```env
AI_MODE=mock
```

Mock mode generates deterministic task descriptions and subtasks without requiring an external AI API key.

This allows reviewers to test the AI workflow without additional configuration or API costs.

### Gemini Mode

```env
AI_MODE=gemini
GEMINI_API_KEY=your_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Restart the backend after changing the configuration.

Gemini mode generates task-specific descriptions and subtasks using structured JSON responses.

AI-generated content is editable and is not automatically saved without user confirmation through the task form.

### AI Service Testing

From the server directory:

```bash
node test-ai.js
```

---

## REST API Overview

### Authentication

| Method | Endpoint           | Access    |
| ------ | ------------------ | --------- |
| POST   | /api/auth/register | Public    |
| POST   | /api/auth/login    | Public    |
| GET    | /api/auth/me       | Protected |

### Tasks

| Method | Endpoint                           | Purpose                   |
| ------ | ---------------------------------- | ------------------------- |
| GET    | /api/tasks                         | Retrieve user tasks       |
| POST   | /api/tasks                         | Create task               |
| GET    | /api/tasks/:id                     | Retrieve task             |
| PATCH  | /api/tasks/:id                     | Update task               |
| DELETE | /api/tasks/:id                     | Delete task               |
| PATCH  | /api/tasks/:id/subtasks/:subtaskId | Update subtask completion |

### AI

| Method | Endpoint            | Purpose                   |
| ------ | ------------------- | ------------------------- |
| POST   | /api/ai/description | Generate task description |
| POST   | /api/ai/subtasks    | Generate subtasks         |

Protected endpoints require an authorization header:

```http
Authorization: Bearer <jwt-token>
```

See [API Documentation](docs/API.md) for detailed request and response formats.

---

## Database Design

The application uses MongoDB with two primary collections:

### Users

Stores registered user accounts and authentication information.

### Tasks

Stores task information, including:

- User ownership reference
- Title
- Description
- Priority
- Category
- Status
- Deadline
- Estimated duration
- Embedded subtasks
- Creation and update timestamps

Each task belongs to an authenticated user. Task access is restricted through server-side ownership checks.

See [Database Documentation](docs/DATABASE.md) for additional details.

---

## Security Considerations

- Passwords are hashed before database storage.
- JWT authentication protects private endpoints.
- Task ownership is validated on the backend.
- Request data is validated before processing.
- AI requests are rate limited.
- Sensitive credentials are stored in environment variables.
- Environment templates contain placeholders.
- Gemini API credentials remain on the server.
- AI service errors are handled without exposing credentials.

Never commit actual environment files or API keys.

---

## Engineering Decisions

### Modular Architecture

Routes, controllers, middleware, models and services are separated to improve readability and maintainability.

### Server-Side Authorization

Task ownership is enforced on the backend rather than relying exclusively on frontend restrictions.

### Embedded Subtasks

Subtasks are embedded within task documents because they belong directly to their parent task.

### AI Service Abstraction

AI generation logic is separated from controllers, allowing Gemini and mock generation modes to share the same API interface.

### Client-Side Analytics

Productivity insights are calculated from authenticated task data without requiring additional analytics endpoints.

### Independent Dashboard Scrolling

Desktop navigation, task content and assistant panels support independent scrolling.

Mobile devices use a collapsible navigation layout.

---

## Testing

The application is tested through manual browser workflows, Postman API requests and a standalone AI service test.

Testing areas include:

- Authentication
- Task CRUD operations
- User data isolation
- Subtask management
- AI generation
- Input validation
- AI rate limiting
- Error handling
- Responsive layouts
- Production build

See [Testing Documentation](docs/TESTING.md) for the detailed test checklist and results.

---

## Production Build

From the client directory:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

The backend must remain available, and its CORS configuration must allow the frontend preview origin.

---

## Current Limitations

- Workspaces are personal rather than collaborative.
- Focus sessions are maintained locally and are not stored as historical work records.
- Estimated task durations do not represent actual time worked.
- Analytics are based on the user's current task data.
- Gemini generation depends on provider availability and API quotas.
- AI rate limiting uses an in-memory store.

---

## Future Enhancements

- Collaborative workspaces
- Calendar integration
- Recurring tasks
- Task reminders and notifications
- Persistent focus session history
- Advanced productivity reports
- Automated integration and end-to-end tests
- Continuous integration and deployment

---

## AI Assistance Disclosure

AI-assisted development tools, including ChatGPT, were used during the development of this project for architecture guidance, code generation, debugging, UI refinement, security review and documentation.

Google Gemini is integrated into the application as a runtime feature for generating task descriptions and subtasks.

Development involved local implementation, integration, testing and iterative refinement of the application.

## Live Deployment

SyncTask AI is deployed and accessible online.

| Resource          | Link                                                             |
| ----------------- | ---------------------------------------------------------------- |
| Live Application  | [Open SyncTask AI](https://synctask-ai.vercel.app)               |
| GitHub Repository | [Source Code](https://github.com/swetanks66/synctask-ai)         |
| Backend API       | [Health Check](https://synctask-ai-gxht.onrender.com/api/health) |

### Production Infrastructure

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas
- AI Integration: Google Gemini

### Hosting Note

The backend uses Render's free hosting tier.
The first request after inactivity may take 50 seconds
or longer due to cold starts.

---

## Developer

**Swetank Kumar**

Full-Stack Software Developer

- GitHub: https://github.com/swetanks66
- LinkedIn: https://www.linkedin.com/in/swetank-kumar-94476a43b/

---
