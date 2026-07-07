# How to Run the Bengaluru Smart Route Optimizer

This guide provides step-by-step instructions to set up and run the Bengaluru Smart Route Optimizer project, which consists of a Python Flask backend and a React (Vite + TypeScript) frontend.

## Prerequisites

Before you begin, ensure you have the following installed on your machine:
- **Node.js** (v18 or higher recommended)
- **npm** (comes with Node.js)
- **Python** (v3.8 or higher recommended)

---

## 1. Running the Backend (Flask)

The backend service provides all the routing algorithms, traffic simulations, and APIs. It runs on port `5000`.

1. **Open a terminal** and navigate to the project's backend directory:
   ```bash
   cd "backend"
   ```

2. **(Optional but recommended) Create a virtual environment:**
   ```bash
   python -m venv venv
   ```
   - **Activate the virtual environment:**
     - **Windows:** `venv\Scripts\activate`
     - **macOS/Linux:** `source venv/bin/activate`

3. **Install the required dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Start the Flask server:**
   ```bash
   python app.py
   ```
   *The backend will now be running on `http://127.0.0.1:5000` (or `http://localhost:5000`). It also automatically starts the background traffic simulation.*

---

## 2. Running the Frontend (React + Vite)


The frontend is a modern web application built with React, TypeScript, and Vite.

1. **Open a new terminal window** (keep the backend running) and navigate to the frontend directory:
   ```bash
   cd "bengaluru-map"
   ```

2. **Install the Node.js dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   *Vite will start the frontend development server, typically on `http://localhost:5173`. Check your terminal for the exact URL.*

---

## 3. Viewing the Application

Once both the backend and frontend servers are running:
1. Open your web browser.
2. Navigate to the frontend URL (e.g., `http://localhost:5173`).
3. The React application will automatically connect to the local Flask backend at `http://localhost:5000`.

You are now ready to explore the Smart Route Optimizer!
