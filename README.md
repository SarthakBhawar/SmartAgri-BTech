# 🌱 SmartAgri – An Integrated Farmer Assistance Portal

**SmartAgri** is an AI-powered web-based farmer assistance platform designed to bring essential agricultural services together in one place. It helps farmers access mandi prices, government schemes, weather updates, crop recommendations and preliminary tomato-leaf disease identification through a single, user-friendly interface.

The project aims to make agricultural information easier to access through Artificial Intelligence, Machine Learning and modern web technologies.

## 🎯 Project Objectives

- Provide a single platform for accessing important agricultural information.
- Help farmers find mandi prices based on state, district and market.
- Make government agricultural schemes easier to discover.
- Provide weather information and soil-based crop recommendations.
- Identify tomato-leaf diseases using a deep learning model.
- Support multilingual access in English, Hindi and Marathi.
- Provide conversational agricultural assistance through an AI chatbot.

## ✨ Key Features

### 1. Mandi Price Finder
- Search agricultural market prices by state, district and market.
- Retrieve market information using the Government of India Open Data Platform (AGMARKNET-associated data).
- Display commodity-wise market price information.

### 2. Government Scheme Finder
- Search government agricultural schemes.
- Filter schemes by category.
- View scheme benefits, eligibility criteria and application details.

### 3. Tomato Leaf Disease Detection
- Upload a tomato-leaf image for disease classification.
- Uses MobileNetV2 with transfer learning.
- Supports 10 tomato-leaf classes.
- Displays the predicted class and top three predictions.

**Model Details:**
- Dataset: 1,609 tomato-leaf images.
- Image Input: 224 × 224 RGB.
- Architecture: MobileNetV2.
- Training: 80/20 training-validation split.
- Techniques: Image augmentation, class weighting, early stopping and learning-rate reduction.

### 4. Weather Information
- Get current weather information using OpenWeather API.
- Retrieve weather details based on location.

### 5. Crop Recommendation
- Provides crop suggestions based on soil type and season.
- Displays predefined information about fertilizer, expected yield and water requirements.

### 6. Multilingual Interface
- Supports three languages:
  - English
  - Hindi
  - Marathi

### 7. AI Chatbot
- Designed to provide conversational agricultural assistance.
- Uses the Gemini API.
- Currently under development and evaluation.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, HTML, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Machine Learning | Python, TensorFlow, Keras |
| Deep Learning Model | MobileNetV2 |
| AI Integration | Google Gemini API |
| External APIs | OpenWeather API, data.gov.in |
| Authentication | JWT, bcryptjs |
| Libraries | Axios, Bootstrap, i18next, NumPy, Pillow |
| Development Tools | VS Code, Git, GitHub |

## 🏗️ System Architecture

The system follows a three-tier architecture consisting of the client layer, application layer and data/AI services.

**System Workflow:**

```text
             USER INPUT
                 |
                 ↓
          REACT FRONTEND
                 |
                 ↓
          EXPRESS BACKEND
                 |
                 ↓
    ┌────────────┼─────────────┐
    ↓            ↓             ↓
 MongoDB    External APIs   Python Classifier
    |            |             |
    └────────────┼─────────────┘
                 |
                 ↓
             GEMINI API
          (Under Development)
                 |
                 ↓
          DISPLAYED RESULT
              TO USER
```

## 🔐 Security

- JWT-based user authentication.
- Password hashing using bcryptjs.
- Backend-based API integration to protect service credentials.
- Input validation and error handling.

## 📌 Project Scope and Limitations

- Disease classification is currently limited to 10 tomato-leaf classes.
- Model performance on an independent held-out test dataset is yet to be evaluated.
- Crop recommendations are based on predefined lookup data.
- External information depends on the availability and freshness of data sources.
- The chatbot is under development.

SmartAgri is intended as an informational support tool and does not replace professional agricultural advice or expert disease diagnosis.

## 🚀 Future Enhancements

- Complete and evaluate the AI chatbot.
- Perform formal model evaluation using accuracy, precision, recall and F1-score.
- Improve disease detection using real-world field images.
- Expand disease detection to additional crops.
- Improve data freshness and source transparency.
- Conduct usability testing with farmers.
- Enhance the platform with additional agricultural services.

## 👨‍💻 Project Team

**Final Year B.Tech – Computer Engineering**  
Sanjivani College of Engineering, Kopargaon  
Academic Year: 2026–2027

| Team Member | Responsibility |
|---|---|
| Sangharsh Bhagwat Adhav | Backend Development & REST APIs |
| Ganesh Sanjay Aher | MobileNetV2 Tomato-Leaf Classifier |
| Sarthak Vijay Bhawar | Gemini API Chatbot Development |
| Unnati Vijay Dabhade | Frontend Development & Multilingual Interface |

**Project Guide:** Dr. P. N. Kalavadekar  
Associate Professor, Department of Computer Engineering

## 📚 Project Information

- **Project Name:** SmartAgri – An Integrated Farmer Assistance Portal
- **Project Type:** Final Year B.Tech Project – Stage I
- **Domain:** Artificial Intelligence, Machine Learning and Smart Agriculture
- **Institution:** Sanjivani College of Engineering, Kopargaon

---

**SmartAgri – Bringing Smart Technology Closer to Farmers. 🌱**
