Event Sphere

A full-stack event booking platform built with the MERN stack. Users can browse, search and book events, and admins can create and manage them from a role-based admin panel.

<!-- Live demo: add your link here after deploying, for example: **Live demo:** https://your-app.vercel.app -->
Features

For users

Sign up and log in securely (JWT authentication)
Browse all upcoming events
Search for events
Book an event

For admins

Role-based access, so only admins can open the admin panel
Create new events
Edit and delete existing events
Upload event images (Cloudinary)
Tech Stack
Part	Technology
Frontend	React.js (Vite), Tailwind CSS
Backend	Node.js, Express.js
Database	MongoDB (Atlas)
Authentication	JWT
Image uploads	Cloudinary
Project Structure
eventsphere/
  backend/    Express API, models, routes, controllers
  frontend/   React (Vite) user interface
Getting Started
Prerequisites
Node.js (v18 or newer)
A MongoDB database (a free MongoDB Atlas cluster works well)
A free Cloudinary account for image uploads
1. Clone the repository
bash
git clone https://github.com/muhammadarman27/eventsphere.git
cd eventsphere
2. Set up the backend
bash
cd backend
npm install

Create a .env file inside the backend folder (you can copy .env.example) and fill in your own values:

env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

Start the server:

bash
npm start

The API runs at http://localhost:5000.

Optional: add sample data to the database.

bash
node seed.js
3. Set up the frontend

Open a new terminal:

bash
cd frontend
npm install

If the frontend needs an API address, set it in frontend/.env (see frontend/.env.example if it exists), for example:

env
VITE_API_URL=http://localhost:5000

Start the app:

bash
npm run dev

Open the address shown in the terminal (usually http://localhost:3000).

Environment Variables
Variable	Description
MONGO_URI	MongoDB connection string
JWT_SECRET	Secret key used to sign login tokens
JWT_EXPIRES_IN	How long a login token stays valid (for example 7d)
CLIENT_URL	Allowed frontend address for CORS (no trailing slash)
CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET	Cloudinary credentials for image uploads

Never commit your .env file. It is already listed in .gitignore.

What I Learned
Building a REST API with Express and MongoDB
Secure login with JWT and role-based access (user and admin)
Connecting a React (Vite) frontend to a backend API
Handling image uploads with Cloudinary
Preparing a full-stack app for deployment
Author

Muhammad Arman, Web Developer from Karachi, Pakistan

GitHub: muhammadarman27
Portfolio: armadev.netlify.app
Email: muhammadarman33277@gmail.com