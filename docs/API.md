# API Documentation

The backend exposes a RESTful API powered by Express.js.

### 1. Get All Todos

- **Method:** `GET`
- **URL:** `/api/todos`
- **Response:** `200 OK`

```json
[
  {
    "id": "uuid",
    "title": "Task 1",
    "description": "...",
    "priority": "Medium",
    "status": "Pending",
    "dueDate": "2023-12-01",
    "createdAt": "...",
    "updatedAt": "..."
  }
]
```

### 2. Get Single Todo

- **Method:** `GET`
- **URL:** `/api/todos/:id`
- **Response:** `200 OK` (Returns the single todo object)
- **Error Codes:** `404 Not Found` (If ID does not exist)

### 3. Create Todo

- **Method:** `POST`
- **URL:** `/api/todos`
- **Request Body:**

```json
{
  "title": "New Task",
  "description": "Optional details",
  "priority": "High",
  "dueDate": "2023-12-31"
}
```

- **Response:** `201 Created`
- **Error Codes:** `400 Bad Request` (Missing required fields)

### 4. Update Todo

- **Method:** `PUT`
- **URL:** `/api/todos/:id`
- **Request Body:**

```json
{
  "title": "Updated Title",
  "description": "Updated details",
  "priority": "Low",
  "status": "Completed",
  "dueDate": "2023-12-31"
}
```

- **Response:** `200 OK`
- **Error Codes:** `404 Not Found`, `400 Bad Request`

### 5. Update Todo Status

- **Method:** `PATCH`
- **URL:** `/api/todos/:id/status`
- **Request Body:**

```json
{
  "status": "Completed"
}
```

- **Response:** `200 OK`
- **Error Codes:** `404 Not Found`, `400 Bad Request`

### 6. Delete Todo

- **Method:** `DELETE`
- **URL:** `/api/todos/:id`
- **Response:** `204 No Content`
- **Error Codes:** `404 Not Found`
