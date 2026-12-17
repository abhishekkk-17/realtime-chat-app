# Pulse Chat – Real-time Chat App

A full-stack real-time chat application with rooms, live online status and typing indicators. Messages are delivered instantly over WebSockets and saved in MongoDB.

**Live demo:** _add your Vercel link here after deploying_

![Pulse Chat screenshot](./screenshot-chat.png)

## Features

- Sign up and log in with JWT authentication (passwords hashed with bcrypt)
- Instant messaging with Socket.io, no page refresh
- Multiple chat rooms, and users can create new rooms
- Live "online in this room" list
- Typing indicator ("Pooja is typing...")
- Message history saved in MongoDB (last 50 messages load when you open a room)
- Auto-reconnect and session restore after a refresh
- Responsive layout, works on mobile

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express |
| Real-time | Socket.io |
| Database | MongoDB with Mongoose |
| Auth | JWT, bcryptjs |

## How it works

1. A user registers or logs in. The API returns a JWT.
2. The React app opens a Socket.io connection and sends the JWT. The server verifies it and rejects bad tokens.
3. When a user opens a room, the client emits `room:join`. The server updates the online list for that room.
4. When a user sends a message, the server saves it to MongoDB and emits `message:new` to everyone in the room.
5. While typing, the client emits `typing` events, which the server forwards to the other users in the room.

```
React (Vite)  <--REST + WebSocket-->  Express + Socket.io  <-->  MongoDB
```

## Run locally

You need Node.js 18+ and a MongoDB database (free MongoDB Atlas cluster works).

**1. Backend**

```bash
cd server
npm install
cp .env.example .env     # then fill in MONGO_URI and JWT_SECRET
npm run dev
```

**2. Frontend** (in a new terminal)

```bash
cd client
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:5001
npm run dev
```

Open http://localhost:5173, create two accounts in two browser windows, and chat.

## Environment variables

`server/.env`

| Name | Example |
| --- | --- |
| `PORT` | `5001` |
| `MONGO_URI` | `mongodb+srv://user:pass@cluster.mongodb.net/chat-app` |
| `JWT_SECRET` | a long random string |
| `CLIENT_URL` | `http://localhost:5173` (your Vercel URL in production) |

`client/.env`

| Name | Example |
| --- | --- |
| `VITE_API_URL` | `http://localhost:5001` (your Render URL in production) |

## API

| Method | Route | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Current user |
| GET | `/api/rooms` | List rooms |
| POST | `/api/rooms` | Create a room |
| GET | `/api/rooms/:name/messages` | Last 50 messages of a room |

Socket events: `room:join`, `message:send`, `message:new`, `typing`, `presence`, `system`.

## Deployment

- **Frontend:** Vercel (root directory `client`, env var `VITE_API_URL`)
- **Backend:** Render (root directory `server`, build `npm install`, start `npm start`). Vercel serverless functions do not support long-lived WebSocket connections, so the backend needs a normal Node server.
- **Database:** MongoDB Atlas (free tier)

## Author

Abhishek Prasad Hule – [LinkedIn](https://www.linkedin.com/in/abhishek-hule) · [GitHub](https://github.com/abhishekkk-17)
