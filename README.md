# HRMS -- Human Resource Management System (Admin Panel)

The **HRMS Web Application** is a modern, scalable, and efficient
platform designed for **administrators** to manage employees,
attendance, and daily HR-related operations.\
It provides an intuitive dashboard, employee management module,
attendance tracking, and seamless search functionality.

## Features

### Employee Management

-   Add new employees\
-   Delete employees\
-   Search employees by name, ID, department, or phone

### Attendance Management

-   Mark attendance (Present/Absent/Late)\
-   View daily attendance
-   Search attendance records by employee 

### Admin Dashboard

-   Total employees\
-   Today's attendance summary\




## Tech Stack

### Frontend

-   Angular 20
-   TypeScript\
-   RxJS\
-   TailwindCSS / SCSS (optional)

### Backend

-   Python 3.14\
-   FastAPI\
-   Pydantic\
-   SQLAlchemy ORM\
-   Uvicorn\
-   PostgreSQL / MySQL / SQLite

## Backend Setup (FastAPI)

``` bash

python3.14 -m venv venv
source venv/bin/activate   # Linux/Mac
venv\Scripts\activate    # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Frontend Setup (Angular 20)

``` bash
npm install
ng serve
ng build --configuration production
```




