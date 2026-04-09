# BharatVaani · भारत वाणी

India's multilingual social discussion platform - language rooms + topic rooms with real-time updates.

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)

### 1. Start Backend

```bash
cd server
# Edit .env if needed (MongoDB URI, etc.)
npm install
npm run seed       # Seed 18 rooms (run once)
npm run dev        # Start server on port 5000
```

### 2. Start Frontend

```bash
cd client
npm install
npm run dev        # Start Vite on port 5173
```

Open http://localhost:5173

---

## Features

- **10 Language Rooms**: हिन्दी, தமிழ், తెలుగు, ಕನ್ನಡ, বাংলা, मराठी, ਪੰਜਾਬੀ, ગુજરાતી, മലയാളം, English
- **8 Topic Rooms**: Politics, Cricket, Cinema/Bollywood, Tech, Food, Travel, Business, Sports
- **Real-time posts** via Socket.io (new posts appear instantly in rooms)
- **Live online count** per room
- **Like & Repost** with optimistic UI
- **Comments / Replies**
- **Follow system** with home feed
- **Notifications** (like, comment, follow, repost)
- **Multilingual support** - 500-char Unicode-aware post limit

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite, TailwindCSS |
| Backend | Node.js, Express |
| Database | MongoDB + Mongoose |
| Real-time | Socket.io |
| Auth | JWT + bcryptjs |
