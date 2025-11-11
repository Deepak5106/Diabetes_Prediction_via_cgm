# 🩺 CGMSync - Early Diabetes Prediction and CGM data Monitoring

![Status](https://img.shields.io/badge/status-in%20progress-yellow)
![Frontend](https://img.shields.io/badge/frontend-React-blue)
![Backend](https://img.shields.io/badge/backend-Flask-green)
![Auth](https://img.shields.io/badge/auth-Clerk-purple)


A modern, web-based application designed to bridge Continuous Glucose Monitor (CGM) data, run predictive analysis using a machine learning model, and provide users with actionable health insights and visualizations.

---

## 🚧 Project Status
> **Under Active Development**
>
> Core functionalities are implemented, with several advanced features currently in progress.

---

## ✨ Key Features

### ✅ Completed & Functional
- **User Authentication:** Secure sign-up and sign-in functionality powered by [Clerk](https://clerk.com/).

- **Live CGM Bridge:** Connects directly to a CGM device (e.g., Dexcom) via Web Bluetooth to fetch real-time glucose data(yet to be tested with CGM).

- **Data Uploader:** Automatically uploads live data to a designated API endpoint (e.g., Nightscout).

- **Historical Data Logs:** A dedicated page to fetch and display the 100 most recent glucose readings from the database.

- **Data Analysis from CSV:** Users can drag and drop a CSV file of their glucose history to generate instant statistical analysis and a visual graph.

- **Health Analytics Dashboard:** Displays key metrics like:
  - Average Glucose  
  - Time in Range (TIR)  
  - Standard Deviation  
  - GMI (Estimated A1c)

- **Profile Management:** Secure profile page to view user details and sign out.

- **Dark/Light Mode:** Theme toggle for better user comfort.

- **Event Logging:** Finalize “Add Event” feature to record meals, exercise, and medication.  

---

### 🧩 In Progress / Planned
- [ ] **Model Explainability Integration:** Connect frontend charts to live output of the ML model to explain predictions.  

- [ ] **Custom Database Backend:** Replace Nightscout dependency with a custom API using **PostgreSQL**.  

- [ ] **Full Profile Page Editing:** Enable users to update profile details directly in the app.  

---

## 🖼️ Screenshots

### Dashboard
-   ***🌞 Light Mode***
    ![Dashboard Light Screenshot](./Screenshots/Screenshot%202025-10-22%20at%201.14.07 AM.png)

-   ***🌙 Dark Mode***
    ![Dashboard Dark Screenshit](./Screenshots/Screenshot%202025-10-22%20at%201.15.04 AM.png)

-   ***Quick Actions***    
    ![Quick Actions](./Screenshots/Screenshot%202025-10-22%20at%201.14.40 AM.png)

-   ***Add Events***
    ![Add events Screenshot](./Screenshots/Screenshot%202025-10-22%20at%201.16.55 AM.png)
_The main dashboard showing the prediction form and quick actions._

### 🔍 Prediction
![Prediction Screenshot](./Screenshots/Screenshot%202025-10-22%20at%201.16.21 AM.png)


### CGM Data Bridge
![CGM Data Screenshot](./Screenshots/Screenshot%202025-10-22%20at%201.16.41 AM.png)  
_The live CGM bridge page, showing connection status and real-time glucose values._

### 🔖 Data Logs Page
![Logs Page Screenshot](./Screenshots/Screenshot%202025-10-22%20at%201.17.15 AM.png)  
_The historical logs viewer, showing recent glucose readings from the database._

### 📈 Analysis Page
![Analysis Page Screenshot](./Screenshots/Screenshot%202025-10-22%20at%201.17.24 AM.png)  
![Analysis Screenshot](./Screenshots/Screenshot%202025-10-22%20at%201.17.49 AM.png)
_The analysis dashboard displaying metric cards and the glucose trend graph._

---

## 🧠 Technology Stack

| Layer | Technologies |
|-------|---------------|
| **Frontend** | React, Tailwind CSS, Recharts |
| **Authentication** | Clerk |
| **Backend (ML Model)** | Python, Flask, Pandas, Scikit-learn |
| **Data Source (Current)** | Nightscout API |
| **Data Source (Planned)** | PostgreSQL |

---

## ⚙️ Getting Started

Follow the steps below to set up the project locally.

### 🧩 Prerequisites
- Node.js and npm  

- Python and pip  

- (Future) A running PostgreSQL instance

---

### 💻 Frontend Setup

1. **Clone the repository:**
    ```bash
    git clone https://github.com/Ishmeet04/CGMSync.git

2. **Navigate to the frontend directory & install dependencies:**
    ```bash
    cd cgm-frontend_ready

    npm install


3. **Add environment variables (Clerk keys, API endpoints, etc.) to a .env file.**

4. **Start the development server:**
    ```bash
    npm run dev

### 🧠 Backend Setup

1. ***Navigate to the backend directory.***
    ```bash
    cd Backend


2. ***Install required Python packages:***
    ```bash
    pip install -r requirements.txt


3. ***Ensure model files are available:***

    - diabetes_predictor_model.pkl

    - preprocessor.pkl

4. ***Run the Flask server:***
    ```bash
    python app.py

