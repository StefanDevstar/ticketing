# Medalyst Ticketing System

A full-stack ticketing system built with Node.js, Express, MongoDB, React, and TypeScript.

## 🚀 Features

- **User Authentication**: JWT-based authentication with login/register
- **Ticket Management**: Create, read, update, and delete tickets
- **Status Tracking**: Track ticket status (Open, In Progress, Closed)
- **Comment Management**: Add, view, and delete comments on tickets
- **Ticket Search/Filter/Sort**: Search tickets by title or ID, filter by status, and sort by creation date
- **API Documentation**: Interactive Swagger documentation
- **Docker Support**: Containerized development environment
- **TypeScript**: Full TypeScript support for both frontend and backend

## 📋 Prerequisites

- **Docker Desktop** - [Download here](https://www.docker.com/products/docker-desktop/)
- **Node.js 20+** (if running locally)
- **pnpm** (if running locally)

## 🛠️ Setup Options

### Docker Setup


```bash
# Clone the repository
git clone https://github.com/medalyst/ticketing.git
cd ticketing

# Start all services
docker-compose up

# Or run in detached mode
docker-compose up -d

# To rebuild after changes
docker-compose up --build

# To stop all services
docker-compose down
```

**Services will be available at:**
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5050
- **Swagger Docs**: http://localhost:5050/api-docs
- **MongoDB**: localhost:27017

## 📁 Project Structure

```
medalyst-ticketing/
├── backend/                 # Node.js/Express API
│   ├── src/
│   │   ├── config/         # Database and Swagger config
│   │   ├── middleware/     # Authentication middleware
│   │   ├── models/         # MongoDB models
│   │   ├── routes/         # API routes
│   │   └── index.ts        # Main server file
│   ├── Dockerfile
│   └── package.json
├── frontend/               # React/TypeScript app
│   ├── src/
│   │   ├── api/           # API client functions
│   │   ├── context/       # React context (auth)
│   │   ├── pages/         # React pages/components
│   │   └── main.tsx       # Main React entry
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml      # Docker services configuration
└── README.md
```

## 📚 API Documentation

Interactive API documentation is available via Swagger UI:

**URL**: http://localhost:5050/api-docs

## 💡 Extensions Made

- **Commenting System**: Added functionality for users to view, add, and delete comments on individual tickets. Comments are displayed chronologically and show the author and timestamp.
- **Ticket Search, Filter & Sort**: Implemented capabilities to search for tickets by title or ticket ID, filter tickets by their status (Open, In Progress, Closed), and sort the ticket list by creation date (ascending or descending).
- **Dedicated Ticket Details Page**: Introduced a new frontend page to view the full details of a single ticket along with its comments.
- **Input Validation**: Basic validation added for comment text on the backend.