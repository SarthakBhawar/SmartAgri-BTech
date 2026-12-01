# 🌱 SmartAgri – Frontend

The frontend of **SmartAgri: An Integrated Farmer Assistance Portal** is developed using React.js and Vite. It provides a user-friendly web interface that brings essential agricultural services together on a single platform.

The application allows farmers to access agricultural market prices, government schemes, weather information, crop recommendations and tomato-leaf disease detection.

## ✨ Features

- **User Authentication:** Registration and login functionality.
- **Mandi Price Finder:** Search agricultural market prices by state, district and market.
- **Government Scheme Finder:** Search and explore agricultural government schemes.
- **Weather Information:** Access weather updates based on location.
- **Crop Advisor:** Get crop, fertilizer, expected yield and water recommendations based on soil type and season.
- **Tomato Leaf Disease Detection:** Upload tomato-leaf images for AI-based disease classification.
- **AI Chatbot:** Interface for conversational agricultural assistance.
- **Multilingual Support:** Supports English, Hindi and Marathi.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js 19 | User interface development |
| Vite 8 | Development server and build tool |
| JavaScript | Application logic |
| HTML5 | Web page structure |
| CSS3 | Styling |
| Bootstrap 5 | UI styling and components |
| React Router DOM | Application navigation |
| Axios | API communication |
| i18next | Internationalization |
| react-i18next | React multilingual integration |
| Lucide React | Icons |
| Oxlint | Code linting |

## 📁 Project Structure

```text
frontend/
│
├── public/
│
├── src/
│   ├── assets/          # Images and static assets
│   ├── components/      # Reusable UI components
│   ├── context/         # Application context
│   ├── locales/         # Language resources
│   ├── pages/           # Application pages
│   ├── services/        # API and service logic
│   │
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
│
├── index.html
├── vite.config.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites
- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone <repository-url>
```

### 2. Navigate to the Frontend Folder

```bash
cd SmartAgri/frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Open in Browser

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

## 📦 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates the production build |
| `npm run preview` | Previews the production build |
| `npm run lint` | Runs Oxlint for code checking |

## 🔗 Backend Integration

The frontend communicates with the Node.js and Express.js backend through REST APIs using Axios.

The backend supports the following services:

- User authentication
- Mandi price retrieval
- Government scheme information
- Weather information
- Crop recommendations
- Tomato-leaf disease prediction
- AI chatbot integration

## 🌐 Multilingual Support

SmartAgri provides a multilingual interface using i18next and react-i18next.

Supported languages:
- English
- Hindi
- Marathi

## 🚀 Future Enhancements

- Improve user experience and accessibility.
- Enhance mobile responsiveness.
- Add support for additional regional languages.
- Improve integration with AI-based agricultural services.

## 👨‍💻 Project Information

**Project:** SmartAgri – An Integrated Farmer Assistance Portal

**Domain:** Smart Agriculture, Artificial Intelligence and Machine Learning

**Department:** Computer Engineering

**Institution:** Sanjivani College of Engineering, Kopargaon

**Academic Year:** 2026–2027

---

**SmartAgri – Bringing Smart Technology Closer to Farmers. 🌱**
