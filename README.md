# 🎓 Placement Pro (PlaceMate)

**Placement Pro (PlaceMate)** is a MERN Stack-based placement management platform designed to help students prepare for placements, explore job and internship opportunities, and manage their placement journey from one place.

The platform provides a modern and user-friendly interface where students can create accounts, manage their profiles, explore opportunities, save jobs, and track their applications.

## 🌐 Live Demo

- **Live Website:** [https://placemate-frontend.onrender.com/]
- **GitHub Repository:** (https://github.com/saadhalai/placemate)

## ✨ Features

- **User Authentication:** Secure student registration and login using JWT authentication.
- **Student Dashboard:** View a personalized dashboard with placement-related information.
- **Job & Internship Listings:** Explore available job and internship opportunities.
- **Job Search & Filters:** Find opportunities based on relevant criteria.
- **Save Jobs:** Save interesting opportunities for later.
- **Application Tracking:** Apply for opportunities and track application status.
- **Student Profile:** Manage personal and academic details.
- **Resume Upload:** Upload and manage your resume.
- **Profile Image Upload:** Add a profile picture to your account.
- **Eligibility Information:** View opportunities based on eligibility requirements.
- **Responsive UI:** Modern interface designed for desktop and mobile devices.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Axios
- React Router

### Backend
- Node.js
- Express.js
- REST API
- JWT Authentication
- bcryptjs
- Multer

### Database
- MongoDB Atlas
- Mongoose

### Deployment & Tools
- Git & GitHub
- Render
- Visual Studio Code
- Postman

## 📁 Project Structure

```text
placemate/
│
├── client/                 # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
│
├── server/                 # Node.js Backend
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## ⚙️ Installation & Setup

Follow these steps to run PlaceMate locally.

### 1. Clone the Repository

```bash
git clone https://github.com/saadhalai/placemate.git
```

### 2. Navigate to the Project Folder

```bash
cd placemate
```

### 3. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_strong_secret_key
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend server:

```bash
npm start
```

### 4. Setup Frontend

Open a new terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

### 5. Open the Application

Visit:

```text
http://localhost:5173
```

Make sure MongoDB Atlas is configured correctly and the backend server is running.

## 🔐 Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key used for JWT authentication |
| `CLIENT_URL` | Frontend URL allowed by backend CORS |
| `NODE_ENV` | Application environment |
| `VITE_API_URL` | Backend API URL used by frontend |

**Important:** Never upload your `.env` files or expose database credentials and secret keys on GitHub.

## 🚀 Deployment

PlaceMate is deployed using **Render**.

- **Frontend:** Render Static Site
- **Backend:** Render Web Service
- **Database:** MongoDB Atlas

Configure the frontend and backend environment variables with your actual deployment URLs and database credentials.

## 🎯 Project Objective

The main objective of PlaceMate is to simplify the placement preparation and job application process for students by providing a centralized platform to explore opportunities, manage profiles, and track applications.

## 👨‍💻 Developer

**Developed as a Full Stack Development (FSD) MCA Project.**

- **Project Name:** Placement Pro (PlaceMate)
- **Technology:** MERN Stack
- **Course:** Master of Computer Applications (MCA)

---

⭐ If you find this project useful, consider giving this repository a star!
