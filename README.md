# Restaurant Management System

A full-stack **Restaurant Management System** developed as a university team project using **Java, Spring Boot, Spring Security, SQLite, HTML, CSS, and JavaScript**.

The system provides separate customer and staff workflows for restaurant operations, including menu management, ordering, payment tracking, order status management, staff notifications, customer reviews, and role-based access control.

## Overview

The Restaurant Management System was designed to provide a single application for managing interactions between customers and restaurant staff.

Customers can register and log in, browse the restaurant menu, place orders, proceed through checkout, track their orders, and submit reviews.

Restaurant staff are provided with role-specific functionality for managing orders and restaurant operations. Waiters can manage customer orders and communicate with kitchen staff, kitchen staff can monitor relevant orders and notifications, and managers are provided with additional management functionality.

The backend is implemented using a layered **Spring Boot** architecture, separating controllers, services, repositories, domain models, DTOs, security, and exception handling. Data is persisted using **SQLite** through Spring Data JPA and Hibernate.

## 🎥 Project Demo

Watch a demonstration of the Restaurant Management System, showcasing the application's customer and staff workflows:

[![Watch the Restaurant Management System Demo](https://img.youtube.com/vi/dvH_a4BPw-Y/maxresdefault.jpg)](https://www.youtube.com/watch?v=dvH_a4BPw-Y)

**Click the image above to watch the full demonstration on YouTube.**

## Key Features

### Customer Features

- User registration and authentication
- Browse available menu items
- View menu item information including:
  - price
  - description
  - calories
  - category
  - vegetarian status
  - gluten-free status
  - availability
- Place restaurant orders
- Associate orders with table numbers
- Checkout and payment workflow
- Track order progress
- View order status
- Submit restaurant reviews

### Staff Features

- Role-specific staff interfaces
- View and manage restaurant orders
- Update order statuses
- Confirm customer orders
- Notify kitchen staff
- Receive waiter and kitchen notifications
- Mark notifications as read
- Cancel orders where appropriate
- Track whether orders have been paid
- Manage restaurant workflow across waiter, kitchen staff, and manager roles

### Menu Management

The application provides REST endpoints for complete menu management, including:

- retrieving all menu items;
- retrieving individual menu items;
- filtering menu items by category;
- creating menu items;
- updating existing menu items; and
- deleting menu items.

Menu items contain information such as price, production cost, description, nutritional information, dietary attributes, availability, category, and image path.

The domain model also calculates the profit margin of menu items and validates that the calculated margin is at least **60%**.

## User Roles

The system implements four user roles:

| Role | Purpose |
| --- | --- |
| `ROLE_CUSTOMER` | Browse the menu, place orders, track orders and submit reviews |
| `ROLE_WAITER` | Confirm and manage customer orders and communicate with the kitchen |
| `ROLE_KITCHEN_STAFF` | Handle kitchen-side order processing and notifications |
| `ROLE_MANAGER` | Access management functionality and staff interfaces |

Role-based access restrictions are implemented using **Spring Security**.

## Technologies

| Technology | Purpose |
| --- | --- |
| Java 21 | Backend application development |
| Spring Boot 3.4.2 | Application framework |
| Spring Web | REST API and web functionality |
| Spring Data JPA | Persistence and repository layer |
| Hibernate | Object-relational mapping |
| Spring Security | Authentication and authorization |
| JWT | Stateless authentication |
| BCrypt | Password hashing |
| SQLite | Application database |
| HTML | Frontend structure |
| CSS | User-interface styling |
| JavaScript | Frontend interaction and API communication |
| Maven | Build and dependency management |
| JUnit / Spring Boot Test | Automated testing |
| JaCoCo | Test coverage analysis |
| Checkstyle | Java code-style analysis |
| SpotBugs | Static code analysis |

## Architecture

The backend follows a layered architecture that separates the responsibilities of the application.

```text
Client / Frontend
        │
        ▼
   Controllers
        │
        ▼
     Services
        │
        ▼
   Repositories
        │
        ▼
  JPA / Hibernate
        │
        ▼
      SQLite
```

Additional layers provide DTOs, authentication and authorization, exception handling, and application configuration.

### Controllers

The controller layer exposes the application's REST endpoints and web routes.

The project contains dedicated controllers for:

- authentication;
- users;
- menu items;
- orders;
- reviews;
- notifications;
- waiter operations; and
- web-page routing.

### Services

The service layer contains application and business logic.

Dedicated services handle:

- menu operations;
- order processing;
- notifications;
- reviews;
- users; and
- waiter operations.

### Repositories

Spring Data repositories provide persistence operations for the main application entities:

- menu items;
- orders;
- reviews; and
- users.

### Domain Models

The application models the main entities involved in restaurant operations, including:

- `User`
- `Customer`
- `Waiter`
- `KitchenStaff`
- `Manager`
- `MenuItem`
- `MenuCategory`
- `Order`
- `OrderItem`
- `OrderStatus`
- `Notification`
- `Review`

The user model uses inheritance to represent the different types of users within the restaurant system.

## Order Workflow

Orders progress through a defined set of states:

```text
PENDING
   │
   ▼
CONFIRMED
   │
   ▼
KITCHEN_CONFIRMED
   │
   ▼
PREPARING
   │
   ▼
READY
   │
   ▼
DELIVERED
```

Orders may also enter the:

```text
CANCELLED
```

state when appropriate.

Each order records information including:

- customer ID;
- table number;
- order items;
- current status;
- payment status; and
- order time.

This allows customers and restaurant staff to track an order throughout the restaurant workflow.

## Authentication and Security

The application uses **Spring Security** together with **JSON Web Tokens (JWT)** for authentication.

Authentication is stateless, with JWTs used to identify authenticated users when accessing protected resources.

Passwords are handled using **BCrypt password hashing**.

The application restricts staff pages according to the authenticated user's role. For example:

- kitchen pages require kitchen-staff or manager authority;
- waiter pages require waiter or manager authority; and
- manager pages require manager authority.

A dedicated JWT authentication filter processes authentication before protected requests reach the application's controllers.

## Notifications

The system includes notification functionality for communication between different restaurant workflows.

Separate API operations support waiter and kitchen notifications, including:

- creating notifications;
- retrieving notifications;
- retrieving unread notifications; and
- marking notifications as read.

This supports communication between front-of-house and kitchen operations during order processing.

## Reviews

Customers can submit reviews through the application.

The review subsystem provides functionality for:

- retrieving reviews;
- creating reviews; and
- deleting reviews.

Review functionality is separated into its own controller, service, repository, DTO, and domain model.

## User Interface

The project includes browser-based interfaces for both customers and restaurant staff.

Customer-facing pages include:

- landing page;
- registration and login;
- customer homepage;
- restaurant menu;
- checkout;
- payment;
- payment confirmation;
- order tracking; and
- customer reviews.

Staff-facing pages include interfaces for:

- waiters;
- kitchen staff;
- managers; and
- menu management.

The frontend communicates with the Spring Boot backend through the application's API endpoints.

## Database

The application uses **SQLite** for persistent data storage.

The database stores information relating to:

- users and staff roles;
- menu items;
- customer orders;
- order items;
- order status;
- payments;
- notifications; and
- reviews.

Spring Data JPA and Hibernate are used to map Java domain objects to the underlying relational database.

The application is configured to use:

```text
restaurant.db
```

as its SQLite database.

## System Diagrams

### UML Class Diagram

The UML class diagram illustrates the principal classes and relationships within the system.

![UML Class Diagram](src/main/resources/digitalized-uml-diagram.png)

### Entity Relationship Diagram

The ER diagram represents the database entities and relationships used by the restaurant system.

![Entity Relationship Diagram](src/main/resources/Restaurant_DB_ER_Diagram.drawio.png)

### UML Sequence Diagram

The sequence diagram illustrates interactions between components during application workflows.

![UML Sequence Diagram](src/main/resources/UML_Sequence_Diagram.png)

## Project Structure

```text
Restaurant-Management-System/
│
├── README.md
├── pom.xml
├── mvnw
├── mvnw.cmd
├── restaurant.db
├── update_database.sh
│
└── src/
    ├── main/
    │   ├── java/
    │   │   └── uk/ac/rhul/group26/restaurant_menu_management/
    │   │       ├── config/
    │   │       ├── controller/
    │   │       ├── dto/
    │   │       ├── exception/
    │   │       ├── model/
    │   │       ├── repository/
    │   │       ├── security/
    │   │       └── service/
    │   │
    │   └── resources/
    │       ├── static/
    │       │   ├── audio/
    │       │   ├── images/
    │       │   ├── js/
    │       │   └── pages/
    │       ├── application.properties
    │       └── SQL and database resources
    │
    └── test/
        └── java/
```

## Running the Application

### Prerequisites

The project requires:

- **Java 21**
- **Maven**
- A modern web browser

Check your installed versions with:

```bash
java -version
mvn -version
```

### Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/Restaurant-Management-System.git
cd Restaurant-Management-System
```

### Start the Application

Using Maven:

```bash
mvn spring-boot:run
```

Once the application has started, open:

```text
http://localhost:8080
```

in your browser.

The application will direct you to the restaurant landing page.

## Testing

The repository contains automated tests covering the application's core domain models and application configuration.

Tests are included for components such as:

- customers;
- users;
- managers;
- waiters;
- kitchen staff;
- menu items;
- menu categories;
- orders;
- order items;
- order statuses;
- notifications; and
- reviews.

Run the automated test suite using:

```bash
mvn test
```

## Code Quality

The Maven configuration includes several tools for maintaining and evaluating code quality.

### JaCoCo

**JaCoCo** is used for test coverage analysis.

```bash
mvn verify
```

The project configuration includes a **90% line-coverage requirement** for the packages included in the JaCoCo coverage check.

### Checkstyle

**Checkstyle** is used to analyse Java code against configured style rules.

```bash
mvn checkstyle:check
```

### SpotBugs

**SpotBugs** provides static analysis for identifying potential defects in the Java source code.

```bash
mvn spotbugs:check
```

## Continuous Integration

The original team repository includes a GitLab CI pipeline covering:

1. compilation;
2. automated tests;
3. JaCoCo verification;
4. Checkstyle analysis; and
5. SpotBugs analysis.

This provided automated validation of the project throughout team development.

## Engineering Concepts Demonstrated

The project applies a range of software-engineering concepts, including:

- Object-oriented programming
- Layered application architecture
- REST API development
- MVC-style separation of concerns
- Database modelling
- Object-relational mapping
- Authentication and authorization
- Role-based access control
- Stateless JWT authentication
- Password hashing
- CRUD operations
- Business-rule validation
- Exception handling
- DTO-based data transfer
- Automated testing
- Test coverage analysis
- Static code analysis
- Continuous integration
- Full-stack web development
- Team-based software development

## Team Project

This application was developed collaboratively as part of a **university software-engineering team project**.

Development involved coordinating work across multiple areas of the application, including:

- backend development;
- frontend development;
- database design;
- menu management;
- order processing;
- user authentication;
- role-based authorization;
- staff workflows;
- notifications;
- testing;
- code-quality analysis;
- debugging; and
- system integration.

The final application required these independently developed components to operate together as a complete restaurant-management platform.

## Project Context

The project was developed to apply software-engineering principles to a realistic multi-user application.

Rather than focusing solely on menu CRUD operations, the completed system models a wider restaurant workflow involving customers, waiters, kitchen staff, and managers. It combines a Spring Boot backend, relational database, browser-based frontend, authentication system, and role-specific functionality within a single application.

## Status

This repository represents the completed academic team project and is maintained as a portfolio project demonstrating experience with **Java, Spring Boot, REST APIs, Spring Security, JWT authentication, SQLite, JPA/Hibernate, frontend development, automated testing, and collaborative software engineering**.
