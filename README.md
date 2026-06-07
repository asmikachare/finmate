# FinMate — College Finance Tracker

A full-stack personal finance web app for college students. Track spending using the **50/30/20 rule**, set savings goals, chat with an AI financial coach, and visualize compound investment growth.

---

## Architecture

```
finmate/
├── backend/    Java 21 · Spring Boot 3 · H2 / PostgreSQL
└── frontend/   Next.js 15 · React 18 · TypeScript · Tailwind CSS
```

---

## Running the App

### 1. Backend

```bash
cd backend
mvn spring-boot:run
```

The API starts on **http://localhost:8080**.
H2 console available at **http://localhost:8080/h2-console** (JDBC URL: `jdbc:h2:mem:finmatedb`).

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app starts on **http://localhost:3000**.

---

## Environment Variables

| Variable            | Where to set     | Description                  |
|---------------------|------------------|------------------------------|
| `ANTHROPIC_API_KEY` | Backend shell env | Enables the AI Coach feature |

Set before running the backend:

```bash
export ANTHROPIC_API_KEY=sk-ant-...
cd backend && mvn spring-boot:run
```

Without it, the AI Coach returns a helpful fallback message.

---

## API Reference

### Transactions

| Method | Endpoint                    | Description                      |
|--------|-----------------------------|----------------------------------|
| GET    | `/api/transactions`         | List all transactions            |
| POST   | `/api/transactions`         | Create a transaction             |
| DELETE | `/api/transactions/{id}`    | Delete a transaction             |
| GET    | `/api/transactions/summary` | Spending summary + safe-to-spend |

### Budget

| Method | Endpoint                | Description                       |
|--------|-------------------------|-----------------------------------|
| GET    | `/api/budget/breakdown` | 50/30/20 targets vs. actual spend |

### Goals

| Method | Endpoint                     | Description             |
|--------|------------------------------|-------------------------|
| GET    | `/api/goals`                 | List all goals          |
| POST   | `/api/goals`                 | Create a goal           |
| POST   | `/api/goals/{id}/contribute` | Add funds to a goal     |
| DELETE | `/api/goals/{id}`            | Delete a goal           |

### AI Coach

| Method | Endpoint          | Body                                                        |
|--------|-------------------|-------------------------------------------------------------|
| POST   | `/api/coach/chat` | `{ message, context: { weeklyIncome, needsSpent, ... } }` |

### Investment

| Method | Endpoint                 | Body                                                       |
|--------|--------------------------|------------------------------------------------------------|
| POST   | `/api/invest/projection` | `{ principal, monthlyContribution, annualRate, years }`   |

### Settings

| Method | Endpoint        | Description                         |
|--------|-----------------|-------------------------------------|
| GET    | `/api/settings` | Get user settings                   |
| PUT    | `/api/settings` | Update weeklyIncome, budgetStartDay |

---

## Tech Stack

**Backend**
- Java 21, Spring Boot 3.2, Maven
- Spring Web, Spring Data JPA
- H2 (dev) / PostgreSQL-ready (prod)

**Frontend**
- Next.js 15 (App Router), React 18, TypeScript
- Tailwind CSS, Framer Motion, Recharts, Zustand, Lucide React

---

## Switching to PostgreSQL

In `backend/src/main/resources/application.properties`, replace the H2 config with:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/finmate
spring.datasource.username=your_user
spring.datasource.password=your_password
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.hibernate.ddl-auto=update
```

And add the PostgreSQL driver to `pom.xml`:

```xml
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <scope>runtime</scope>
</dependency>
```

