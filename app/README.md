# ChatApp Frontend

Modern React chat application with real-time messaging, built with Vite, React 18, and Socket.io.

## Features

- **Real-time Messaging**: Instant message delivery using Socket.io
- **User Authentication**: JWT-based login and registration
- **Private & Group Chats**: Support for both 1-on-1 and group conversations
- **Modern UI**: Beautiful, responsive design with custom animations
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Custom Color Palette**: Carefully crafted color scheme for optimal UX

## Tech Stack

- **React 18** - Frontend framework with hooks
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **Socket.io Client** - Real-time communication
- **Axios** - HTTP client for API requests
- **React Router** - Client-side routing
- **React Hot Toast** - Beautiful notification system
- **Lucide React** - Beautiful icon library

## Installation

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Build for production:

```bash
npm run build
```

## Environment Setup

Make sure your backend server is running on `http://localhost:5000` or update the API base URL in `src/services/api.js`.

## Project Structure

```
src/
├── components/
│   ├── Auth/
│   │   ├── AuthContainer.jsx
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── Chat/
│   │   ├── ChatContainer.jsx
│   │   ├── ChatList.jsx
│   │   ├── ChatWindow.jsx
│   │   ├── Message.jsx
│   │   └── MessageInput.jsx
│   ├── Group/
│   │   └── CreateGroup.jsx
│   ├── Users/
│   │   └── UsersList.jsx
│   └── Header.jsx
├── context/
│   └── AuthContext.jsx
├── services/
│   └── api.js
├── utils/
│   └── socket.js
├── App.jsx
├── main.jsx
└── index.css
```

## Features Overview

### Authentication

- Beautiful login/register forms with smooth animations
- Input validation and error handling
- JWT token management
- Automatic token refresh

### Chat Interface

- Sidebar with chat list and search functionality
- Real-time message delivery
- Message status indicators
- Delete messages functionality
- Responsive design

### User Management

- Browse all users
- Start new conversations
- Search users by name or email

### Group Management

- Create new groups
- Add/remove members
- Group chat functionality

## Custom Color Palette

The app uses a carefully crafted color palette:

- **Rosy Brown**: `#c4a69d` - Warm, earthy tones
- **Cambridge Blue**: `#98a886` - Natural, calming greens
- **Payne Gray**: `#465c69` - Professional blue-grays
- **Space Cadet**: `#363457` - Deep, sophisticated purples
- **Ultra Violet**: `#735290` - Vibrant, energetic purples

## API Integration

The frontend integrates with the backend through:

- **User APIs**: Registration, login, user management
- **Message APIs**: Send, receive, delete messages
- **Group APIs**: Create, manage groups and members
- **Socket.io**: Real-time message delivery

## Development

- Hot reload enabled for fast development
- ESLint configuration for code quality
- Responsive design tested on multiple screen sizes
- Optimized animations for smooth performance

## Performance

- Lazy loading for optimal bundle size
- Optimized re-renders with React hooks
- Efficient state management
- Smooth animations without blocking UI

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

---

Built with ❤️ using modern web technologies.
