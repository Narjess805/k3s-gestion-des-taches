# Multi-Tier Docker Compose Application – Task Manager

A complete three-tier web application for managing tasks, built with modern DevOps practices using Docker Compose, featuring frontend, backend, and database services with CRUD operations.

## 📋 Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                     Docker Compose Stack                     │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  Frontend (nginx:alpine)          Backend (Node.js+Express)  │
│  ┌─────────────────────────┐      ┌─────────────────────┐   │
│  │ HTML/CSS/JavaScript     │◄────►│ REST API            │   │
│  │ Served on :8080         │      │ Served on :3001     │   │
│  └─────────────────────────┘      └─────────────────────┘   │
│         (frontend-net)                    │                  │
│                                           │                  │
│                                    (backend-net)             │
│                                           │                  │
│                        ┌──────────────────▼─────────────┐   │
│                        │   Database (PostgreSQL:15)      │   │
│                        │   Port 5432 (internal)          │   │
│                        └─────────────────────────────────┘   │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

**Network Isolation:**
- `frontend-net`: Connects frontend ↔ backend only
- `backend-net`: Connects backend ↔ database only
- Database is **isolated** from frontend (principle of least privilege)

## 🚀 Quick Start

### Prerequisites
- Docker Desktop or Docker Engine
- Docker Compose (v3.8+)
- Git

### Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Narjess805/dockercompose.git
   cd dockercompose
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials if needed
   ```

3. **Start all services:**
   ```bash
   docker-compose up --build -d
   ```

4. **Wait for health checks to pass (~30 seconds):**
   ```bash
   docker-compose ps
   # All services should show "healthy" or "Up"
   ```

5. **Open in browser:**
   ```
   http://localhost:8080
   ```

## � Kubernetes Deployment

### Prerequisites
- Kubernetes cluster (e.g., Minikube, Docker Desktop with Kubernetes, or cloud provider)
- kubectl configured
- Docker registry access (if using private images)

### Build and Push Images
Before deploying to Kubernetes, build and push the Docker images:

```bash
# Build backend image
cd backend
docker build -t your-registry/backend:latest .
docker push your-registry/backend:latest

# Build frontend image
cd ../frontend
docker build -t your-registry/frontend:latest .
docker push your-registry/frontend:latest

# Note: Database uses public postgres:15-alpine image
```

### Deploy to Kubernetes
1. **Apply the manifests:**
   ```bash
   kubectl apply -f k8s/
   ```

2. **Check deployment status:**
   ```bash
   kubectl get pods -n dockercompose
   kubectl get services -n dockercompose
   kubectl get ingress -n dockercompose
   ```

3. **Access the application:**
   - If using Minikube: `minikube service frontend -n dockercompose`
   - If using Ingress: Access via the configured host (default: localhost)

### Cleanup
```bash
kubectl delete namespace dockercompose
```

## �📁 Project Structure

```
dockercompose/
├── backend/
│   ├── Dockerfile              # Multi-stage build (Node.js)
│   ├── package.json            # Dependencies
│   ├── index.js                # Express API server
│   └── .dockerignore
├── frontend/
│   ├── Dockerfile              # nginx with environment variable support
│   ├── index.html              # UI markup
│   ├── app.js                  # CRUD operations & event handlers
│   ├── styles.css              # Modern responsive design
│   ├── config.template.js      # API URL template
│   └── .dockerignore
├── database/
│   └── init.sql                # PostgreSQL initialization script
├── k8s/
│   ├── namespace.yaml          # Kubernetes namespace
│   ├── configmap-db.yaml       # Database initialization config
│   ├── pvc.yaml                # Persistent volume claim
│   ├── deployment-db.yaml      # Database deployment
│   ├── service-db.yaml         # Database service
│   ├── deployment-backend.yaml # Backend deployment
│   ├── service-backend.yaml    # Backend service
│   ├── deployment-frontend.yaml# Frontend deployment
│   ├── service-frontend.yaml   # Frontend service
│   └── ingress.yaml            # Ingress for external access
├── docker-compose.yml          # Service orchestration
├── .env                        # Database credentials (gitignored)
├── .env.example                # Template for .env
├── .gitignore                  # Git exclusions
└── README.md                   # This file
```

## 🛠️ Technology Stack

| Component | Technology | Version |
|-----------|-----------|---------|
| **Frontend** | HTML5, CSS3, JavaScript (Vanilla) | - |
| **Frontend Server** | nginx | alpine |
| **Backend** | Node.js, Express, CORS | 18-alpine |
| **Database** | PostgreSQL | 15-alpine |
| **Orchestration** | Docker Compose | 3.8+ |
| **Kubernetes** | Deployments, Services, Ingress | - |

## 📚 API Endpoints

### Health Check
```
GET /health
Response: { "status": "ok" }
```

### Task Operations

#### Retrieve all tasks
```
GET /api/tasks
Response: [
  { "id": 1, "title": "...", "description": "...", "status": "pending" },
  ...
]
```

#### Create a new task
```
POST /api/tasks
Content-Type: application/json
Body: { "title": "Task title", "description": "...", "status": "pending" }
Response: { "id": 1, "title": "...", "description": "...", "status": "pending" }
```

#### Update a task
```
PUT /api/tasks/:id
Content-Type: application/json
Body: { "title": "Updated title", "description": "...", "status": "done" }
Response: { "id": 1, "title": "Updated title", ... }
```

#### Delete a task
```
DELETE /api/tasks/:id
Response: { "success": true }
```

## ✅ Tests and Validation

### Test 1: Service Status
Verify all services are running and healthy:
```bash
docker-compose ps
```

**Expected output:**
```
NAME                    STATUS                PORTS
database-1              Up (healthy)          5432/tcp
backend-1               Up (healthy)          0.0.0.0:3001->3000/tcp
frontend-1              Up (health: starting) 0.0.0.0:8080->80/tcp
```

### Test 2: Network Isolation
Verify frontend **cannot** reach database directly (security principle):
```bash
docker exec dockercompose-frontend-1 sh -c "wget -O- http://database:5432 2>&1 | head -1"
```

**Expected result:** Connection refused or timeout (proves isolation)

### Test 3: Backend API Connectivity
Test backend from host:
```powershell
# Get all tasks
Invoke-RestMethod 'http://localhost:3001/api/tasks' | ConvertTo-Json

# Create a task
$body = @{ title='Test Task'; description='Testing'; status='pending' } | ConvertTo-Json
Invoke-RestMethod -Uri 'http://localhost:3001/api/tasks' -Method Post -ContentType 'application/json' -Body $body

# Update a task (replace ID=1)
$body = @{ title='Updated'; description='Changed'; status='done' } | ConvertTo-Json
Invoke-RestMethod -Uri 'http://localhost:3001/api/tasks/1' -Method Put -ContentType 'application/json' -Body $body

# Delete a task
Invoke-RestMethod -Uri 'http://localhost:3001/api/tasks/1' -Method Delete
```

### Test 4: Database Connectivity
Verify backend can query the database:
```bash
docker exec dockercompose-backend-1 sh -c "curl -s http://localhost:3000/health"
# Expected: {"status":"ok"}
```

### Test 5: Data Persistence
Test volume persistence:
```bash
# 1. Add a task via the UI (http://localhost:8080)
# 2. Stop containers
docker-compose down

# 3. Restart containers
docker-compose up -d

# 4. Verify task still exists
docker-compose ps
curl http://localhost:3001/api/tasks
# Expected: Previous task should still be there
```

### Test 6: Frontend CRUD Operations
1. Open http://localhost:8080 in browser
2. **Add:** Fill in title and description, click "Add Task"
   - ✅ Task should appear immediately in the list below
3. **Edit:** Click "Edit" button on a task
   - ✅ Form inputs appear with current values
   - Modify and click "Save"
   - ✅ Task updates without page reload
4. **Delete:** Click "Delete" button on a task
   - ✅ Confirmation dialog appears
   - ✅ Task disappears after confirmation

### Test 7: Resource Limits
Verify containers respect CPU and memory constraints:
```bash
docker stats --no-stream
```

**Expected limits:**
- `database`: CPU 0.5, Memory 512M
- `backend`: CPU 0.5, Memory 256M
- `frontend`: CPU 0.25, Memory 128M

### Test 8: Health Checks
Monitor health check status:
```bash
docker inspect dockercompose-backend-1 | grep -A 5 Health
docker inspect dockercompose-frontend-1 | grep -A 5 Health
```

## 🐛 Troubleshooting

### Services fail to start
```bash
# Check logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs database

# Restart all services
docker-compose restart
```

### Port already in use (3001 or 8080)
```bash
# Find process using port 3001
netstat -ano | findstr :3001

# Use different port: edit docker-compose.yml
# Change "3001:3000" to "3002:3000" and "8080:80" to "8081:80"
```

### Database connection error
```bash
# Check database logs
docker-compose logs database

# Verify credentials in .env match docker-compose.yml
cat .env
```

### Frontend shows "Error loading tasks"
```bash
# Verify backend is accessible from frontend
docker exec dockercompose-frontend-1 sh -c "curl -s http://backend:3000/health"

# Check frontend logs
docker-compose logs frontend

# Verify API_URL in config.js
docker exec dockercompose-frontend-1 cat /usr/share/nginx/html/config.js
```

## 🔒 Security Features

✅ **Non-root users:** All services run as non-root users (appuser)  
✅ **Network isolation:** Frontend cannot access database directly  
✅ **CORS enabled:** Backend accepts requests only from allowed origins  
✅ **Health checks:** Automatic container restart on failure  
✅ **Input validation:** SQL parameterized queries (no injection)  
✅ **Environment variables:** Sensitive data in `.env` (gitignored)  

## 📸 Screenshots

Place screenshots in the `screenshots/` directory demonstrating:
1. `docker-compose ps` output (all services healthy)
2. `docker network ls` showing frontend-net and backend-net
3. `docker volume ls` showing tasksdb-data
4. Frontend UI with task list
5. Add/Edit/Delete operations in action
6. Network isolation test (frontend → database connection fails)

## 📖 Additional Commands

### View real-time logs
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f database
```

### Stop services
```bash
docker-compose stop
```

### Remove containers and volumes
```bash
docker-compose down -v
```

### Rebuild specific service
```bash
docker-compose up --build -d backend
```

### Access database directly
```bash
docker exec -it dockercompose-database-1 psql -U taskuser -d tasksdb
# List tables: \dt
# View tasks: SELECT * FROM tasks;
# Exit: \q
```

### View image sizes
```bash
docker images | grep dockercompose
```

## 🚢 Deployment

For production deployments:

1. **Use secrets management** instead of .env files
2. **Enable authentication** on the API (JWT, OAuth2)
3. **Use a reverse proxy** (Traefik, nginx) for SSL/TLS
4. **Monitor logs** with ELK Stack or similar
5. **Scale services** using Docker Swarm or Kubernetes
6. **Use managed database** (AWS RDS, Azure Database) instead of container

## 📝 Notes

- **Backend port on host:** 3001 (to avoid conflict with Grafana on 3000)
- **Frontend port on host:** 8080
- **Database port (internal):** 5432
- **Database name:** `tasksdb`
- **Database user:** `taskuser` (configured in `.env`)

## 📄 License

This project is provided as-is for educational purposes.

## 👤 Author

Created by **Narjess805** for Docker Compose DevOps Lab

---

**Last updated:** March 2, 2026  
**Status:** ✅ All services running and tested

#   d e p l y e m e n t - k u b e r n e t s -  
 #   k 3 s - g e s t i o n - d e s - t a c h e s  
 