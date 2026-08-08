# Secure Order Management Dashboard

Full-stack coding exercise implementation using Spring Boot, Spring Security, JWT, Spring Data JPA, PostgreSQL/H2, React, Redux Toolkit, Redux Saga, Jest, and React Testing Library.

## Features
- Register and login with BCrypt password hashing
- Stateless JWT authentication
- Role-based authorization (`USER`, `ADMIN`)
- Create, list, view, update, and delete orders
- Users can access only their own orders; admins can access all orders
- Request validation and global exception handling
- Structured application logging
- Backend unit and integration tests
- Frontend component and Redux tests
- Docker Compose for PostgreSQL

## Run locally

### 1. Database
```bash
docker compose up -d postgres
```

### 2. Backend
```bash
cd backend
mvn spring-boot:run
```
Backend: `http://localhost:8080`

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend: `http://localhost:5173`

## Demo users
The application initializes:
- `admin@example.com` / `Admin@123`
- `user@example.com` / `User@123`

## Tests
```bash
cd backend && mvn test
cd frontend && npm test
```

## API summary
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/orders`
- `GET /api/orders/{id}`
- `POST /api/orders`
- `PUT /api/orders/{id}`
- `DELETE /api/orders/{id}`
