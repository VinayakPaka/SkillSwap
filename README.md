<div align="center">
  <img src="./logo.svg" alt="SkillSwap Logo" width="200" height="200">
  
  # SkillSwap
  
  ### 🔄 Peer-to-Peer Skill Exchange Platform
  
  *Exchange skills, not money. Learn together, grow together.*
  
  ![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
  ![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white)
  ![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
  ![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
  ![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
  ![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
  
  [Features](#-features) • [Tech Stack](#-tech-stack) • [Getting Started](#-getting-started) • [API Docs](#-api-documentation) • [Screenshots](#-screenshots)
  
</div>

---

## 📖 About

**SkillSwap** is a full-stack mobile application that revolutionizes how people learn and share knowledge. Instead of paying for courses or tutorials, users exchange their skills directly with others in the community. Whether you're a developer wanting to learn design, or a chef interested in photography, SkillSwap connects you with the right people.

### Why SkillSwap?

- 💰 **Zero Cost Learning** - Trade skills instead of money
- 🤝 **Community Building** - Connect with like-minded learners
- 🎯 **Personalized Matching** - Smart algorithm matches complementary skills
- 💬 **Integrated Chat** - Coordinate sessions seamlessly
- ⭐ **Trust System** - Rate and review after each exchange

## ✨ Features

### 🔐 Authentication & Profiles
- **Secure Authentication** - JWT-based login/register with password hashing
- **User Profiles** - Customize your profile with bio and contact info
- **Skill Management** - Add skills you offer and skills you want to learn
- **Rating System** - Build reputation through user ratings

### 🔍 Discovery & Matching
- **Browse Skills** - Explore all available skills in the community
- **Category Filters** - Filter by 15+ skill categories (Development, Design, Language, etc.)
- **Smart Matching** - AI-powered matching based on complementary skills
- **Search** - Find specific skills or users quickly

### 🤝 Skill Exchange
- **Send Requests** - Propose skill swaps with detailed messages
- **Request Management** - Accept or reject incoming swap requests
- **Status Tracking** - Monitor pending, accepted, and completed exchanges
- **Exchange Completion** - Mark swaps as complete when finished

### 💬 Communication
- **In-App Chat** - Real-time messaging with matched users
- **Conversation List** - View all your active conversations
- **Message History** - Keep track of all communications
- **Unread Indicators** - Never miss important messages

### 📊 Analytics
- **Dashboard** - View your exchange statistics at a glance
- **Active Matches** - See all your current skill exchange partners
- **Request Insights** - Track sent and received requests

## 🛠 Tech Stack

<table>
<tr>
<td width="50%" valign="top">

### Frontend 📱
- **[React Native](https://reactnative.dev/)** - Cross-platform mobile framework
- **[Expo](https://expo.dev/)** - Development platform and tools
- **[React Navigation 6](https://reactnavigation.org/)** - Stack + Bottom Tab navigation
- **Context API** - Global state management
- **AsyncStorage** - Persistent token storage
- **[Axios](https://axios-http.com/)** - HTTP client with interceptors

</td>
<td width="50%" valign="top">

### Backend 🔧
- **[Node.js](https://nodejs.org/)** - JavaScript runtime
- **[Express.js](https://expressjs.com/)** - Web application framework
- **[MongoDB](https://www.mongodb.com/)** - NoSQL database
- **[Mongoose](https://mongoosejs.com/)** - ODM for MongoDB
- **[JWT](https://jwt.io/)** - Secure authentication tokens
- **[bcryptjs](https://www.npmjs.com/package/bcryptjs)** - Password hashing
- **[CORS](https://www.npmjs.com/package/cors)** - Cross-origin resource sharing

</td>
</tr>
</table>

## 📁 Project Structure

```
skill-swap/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── middleware/
│   │   └── auth.js            # JWT middleware
│   ├── models/
│   │   ├── User.js            # User + Skills model
│   │   ├── SkillRequest.js    # Swap request model
│   │   └── Message.js         # Chat message model
│   ├── routes/
│   │   ├── auth.js            # Auth APIs
│   │   ├── users.js           # User profile APIs
│   │   ├── skills.js          # Skill browsing APIs
│   │   ├── requests.js        # Swap request APIs
│   │   └── messages.js        # Chat APIs
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── screens/
│   │   │   ├── auth/
│   │   │   │   ├── LoginScreen.js
│   │   │   │   └── RegisterScreen.js
│   │   │   └── main/
│   │   │       ├── HomeScreen.js
│   │   │       ├── BrowseScreen.js
│   │   │       ├── RequestsScreen.js
│   │   │       ├── ChatScreen.js
│   │   │       ├── ProfileScreen.js
│   │   │       └── EditSkillsScreen.js
│   │   ├── navigation/
│   │   │   └── AppNavigator.js
│   │   ├── services/
│   │   │   └── api.js
│   │   └── utils/
│   │       └── constants.js
│   ├── App.js
│   └── package.json
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)
- Expo CLI (`npm install -g expo-cli`)
- Android Studio / Xcode (for emulators) or Expo Go app

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file (copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your MongoDB URI:
   ```env
   MONGODB_URI=mongodb://localhost:27017/skillswap
   JWT_SECRET=your_secret_key
   PORT=5000
   ```

5. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Update API URL in `src/services/api.js`:
   - For Android Emulator: `http://10.0.2.2:5000/api`
   - For iOS Simulator: `http://localhost:5000/api`
   - For Physical Device: `http://YOUR_IP:5000/api`

4. Start the app:
   ```bash
   npm start
   ```

5. Scan QR code with Expo Go or run on emulator:
   ```bash
   npm run android  # Android
   npm run ios      # iOS
   ```

## 📱 API Documentation

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |

### Users & Skills
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/profile` | Get profile |
| PUT | `/api/users/profile` | Update profile |
| PUT | `/api/users/skills` | Update skills |
| GET | `/api/users/:id` | Get user by ID |
| POST | `/api/users/:id/rate` | Rate user |

### Skills
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/skills` | Browse all skills |
| GET | `/api/skills/categories` | Get categories |
| GET | `/api/skills/matches` | Get potential matches |

### Requests
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/requests` | Send swap request |
| GET | `/api/requests` | Get all requests |
| PUT | `/api/requests/:id` | Accept/Reject request |
| PUT | `/api/requests/:id/complete` | Mark as completed |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/messages/:requestId` | Get chat messages |
| POST | `/api/messages` | Send message |
| GET | `/api/messages/conversations/list` | Get conversations |

## 📸 Screenshots

<div align="center">

### 🔐 Authentication Flow
| Login Screen | Register Screen |
|:------------:|:---------------:|
| Gradient background with secure JWT login | Form validation and user registration |

### 🏠 Main Application
| Home Dashboard | Browse Skills | Skill Requests |
|:--------------:|:-------------:|:--------------:|
| View stats, matches & recent activity | Filter by category & search skills | Accept/reject swap requests |

| Chat Interface | User Profile | Edit Skills |
|:--------------:|:------------:|:-----------:|
| Real-time messaging with partners | View ratings & skill list | Manage offered & wanted skills |

</div>

> 📝 *Screenshots coming soon! The app features a modern UI with gradient backgrounds, smooth animations, and intuitive navigation.*

## 🧪 Testing

1. Register two accounts
2. Add skills to both accounts (offered and wanted)
3. Browse skills from one account
4. Send a swap request
5. Accept the request from other account
6. Start chatting
7. Mark as complete and rate

## 📝 Key Features Explained

### JWT Authentication
- Token stored in AsyncStorage
- Automatic token refresh on app start
- Protected routes and API calls

### Skill Matching
- Matches users based on complementary skills
- "You offer what they want, they offer what you want"

### Real-time Chat
- Poll-based message updates (every 5 seconds)
- Read receipts
- Date headers

### Rating System
- 1-5 star ratings after skill exchange
- Average rating calculated automatically

## 🗺️ Roadmap

- [ ] Real-time notifications (Push notifications)
- [ ] WebSocket-based chat for instant messaging
- [ ] Video call integration for remote skill sessions
- [ ] Calendar integration for scheduling exchanges
- [ ] Skill verification badges
- [ ] Multi-language support
- [ ] Dark mode theme
- [ ] In-app reviews and testimonials
- [ ] Social media sharing
- [ ] Advanced analytics dashboard

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](../../issues).

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 👨‍💻 Author

**Vinayak Paka**

- GitHub: [@vinayakpaka](https://github.com/vinayakpaka)

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built as part of a Full-Stack React Native development course
- Icons and assets from Expo vector-icons
- UI inspiration from modern social networking apps
- Community feedback and testing

## 📞 Support

If you like this project, please consider giving it a ⭐️ on GitHub!

For questions or support, please open an issue or reach out via email.

---

<div align="center">
  
  **Made with ❤️ and React Native**
  
  *Happy Skill Swapping! 🔄*

</div>
