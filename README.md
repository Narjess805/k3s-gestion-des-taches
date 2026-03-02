# Multi-Tier Docker Compose Application

This repository contains a simple three-tier application (frontend, backend, database) designed for a Docker Compose lab.

## Structure
- `frontend/` static UI served by nginx
- `backend/` Node.js Express API
- `database/` PostgreSQL initialization script

## Usage
1. Copy or adjust `.env` with your database credentials.
2. Run `docker-compose up --build -d` to start all services.
3. Access the frontend at `http://localhost:8080`.

## Tests and Validation
(see lab instructions for full list)

## Screenshots
Add screenshots under `/screenshots` directory

## Commands Useful
- `docker-compose ps`
- `docker network ls`
- `docker volume ls`
- `docker stats`

