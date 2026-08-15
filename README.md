# ServiceNest

**Tagline:**
A full-stack service marketplace connecting customers with trusted nearby service professionals through real-time booking, OTP verification, and location-aware provider discovery.

## Overview
ServiceNest is a comprehensive platform designed to streamline the process of finding and booking home service professionals. By combining real-time communication, robust provider management, and location-based discovery, ServiceNest delivers a seamless experience for both customers and service providers. 

Built with scalability and user experience in mind, it leverages a modern tech stack featuring React, Express, MongoDB, Socket.io, and Google Maps integration to ensure quick connections, transparent pricing, and secure job completion.

## Features

### User Features
- **Authentication**: Secure registration and login for end users.
- **Service Discovery**: Browse available service categories and filter providers based on specific needs.
- **Maps**: Real-time location search and map previews for accurate service targeting.
- **Booking**: Detailed booking flow featuring date/time selection, address confirmation, and dynamic price estimation.
- **Live Tracking**: Visual timeline for bookings updating instantly via sockets.
- **OTP Verification**: Secure code generation to ensure verified service initiation.

### Provider Features
- **Dashboard**: Centralized hub to view incoming and past service requests.
- **Live Bookings**: Accept, reject, and manage bookings in real-time.
- **Earnings**: Track revenue and completed jobs.
- **Availability**: Manage working status and service boundaries.

### Platform Features
- **Real-time Updates**: Socket.io integration ensuring immediate synchronization across all active dashboards.
- **Geolocation**: Distance and duration logic calculated for fair pricing and localized provider discovery.
- **Responsive UI**: Custom built Vanilla CSS components providing a flawless experience across all devices.

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React (Vite), React Router, Vanilla CSS, Axios, Socket.io-client |
| **Backend** | Node.js, Express, Socket.io, Mongoose, JWT, bcryptjs |
| **Database** | MongoDB |
| **APIs** | Google Maps (Geocoding, Distance Matrix, Places) |

## Architecture
The application follows a standard monolithic client-server architecture with real-time capabilities injected via WebSockets.
- The **Frontend** operates as a Single Page Application (SPA), heavily utilizing context for global state (Authentication) and custom hooks for persistent real-time connections.
- The **Backend** exposes RESTful endpoints secured by robust JWT middleware and Role-Based Access Control (RBAC), alongside an event-driven Socket.io server.
- The **Database** stores geospatial indexes (`2dsphere`) to efficiently query nearby providers.

## Project Structure
```
ServiceNest/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       │   ├── booking/
│       │   ├── common/
│       │   ├── layout/
│       │   ├── maps/
│       │   └── ui/
│       ├── context/
│       ├── hooks/
│       ├── pages/
│       ├── routes/
│       ├── services/
│       ├── styles/
│       └── main.jsx
└── README.md
```

## Booking Workflow
1. **Discover**: Users browse categories and find local professionals.
2. **Book**: Users specify an address, time, and date. The platform generates a live price estimate.
3. **Confirm**: The booking request is dispatched securely to the specific provider's dashboard.
4. **Live Updates**: When the provider accepts, the user’s dashboard is instantly updated via WebSocket.
5. **OTP**: An OTP is provided to the user, which they must give to the provider upon arrival to start the job.
6. **Complete**: The provider marks the job as completed, updating statuses and their earnings metrics immediately.

## Environment Variables

### Backend (`backend/.env`)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/servicenest
JWT_SECRET=your_jwt_secret_here
GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
FRONTEND_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Installation

### Backend
```bash
cd backend
npm install
npm start
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Current Implementation Status

| Phase | Status |
|---|---|
| Backend Verification | ✅ |
| API Validation | ✅ |
| Frontend Foundation | ✅ |
| Authentication | ✅ |
| Service Discovery | ✅ |
| Booking System | ✅ |
| Trust & Provider Management | Pending |
| Admin & Final Polish | Pending |

## Screens
Currently implemented screens include:
- Landing Page (Hero, Categories, Popular Providers)
- Authentication (User/Provider Login and Registration)
- Provider Discovery (Search, Filters, Map View)
- Provider Profile (Details, Reviews, Booking Trigger)
- Booking Modal (Location, DateTime, Price Estimate)
- User Dashboard (Bookings, OTP display, Live Timeline)
- Provider Dashboard (Manage bookings, Earnings summary, OTP input)

## Future Enhancements
- Comprehensive Admin Dashboard for platform oversight.
- Document verification and approval workflows for Providers.
- Integrated Payment gateways (Stripe/PayPal).
- Push notifications and SMS alerts.
