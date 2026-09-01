# 📦 Inventory Management System

A modern **desktop inventory management application** built with **React, TypeScript, Node.js, SQLite, and Electron**.

The application provides a reliable local solution for managing inventory data, with persistent SQLite storage and a secure separation between the React renderer and Electron's main process.

---

## ✨ Features

* 📦 **Inventory Management** — Add, update, view, and manage products
* 🗄️ **Persistent Data Storage** — Store inventory data locally using SQLite
* ⚡ **Fast & Responsive UI** — Built with React and Vite
* 🔄 **IPC Communication** — Secure communication between renderer and main processes
* 🔐 **Secure Electron Architecture** — Context Isolation with Node.js integration disabled
* 💾 **Persistent Application Data** — Inventory data survives application restarts and updates
* 🖥️ **Desktop Experience** — Cross-platform desktop application powered by Electron

---

## 🚀 Tech Stack

| Technology          | Purpose                                |
| ------------------- | -------------------------------------- |
| ⚛️ **React 18**     | Frontend user interface                |
| 🔷 **TypeScript**   | Type-safe application development      |
| ⚡ **Vite**          | Frontend development and build tooling |
| 🖥️ **Electron**    | Cross-platform desktop runtime         |
| 🟢 **Node.js**      | Electron main-process runtime          |
| 🗄️ **SQLite3**     | Local database and persistent storage  |
| 🔐 **Electron IPC** | Secure communication between processes |

---

## 🏗️ Architecture

The application follows Electron's **multi-process architecture**, separating the React renderer from Node.js and database operations.

```text
┌─────────────────────────────────────┐
│           React Renderer            │
│        UI & Application Logic       │
└──────────────────┬──────────────────┘
                   │
                   │ window.api
                   ▼
┌─────────────────────────────────────┐
│          Preload Process             │
│        Secure IPC API Bridge         │
└──────────────────┬──────────────────┘
                   │
                   │ IPC
                   ▼
┌─────────────────────────────────────┐
│          Electron Main              │
│     Node.js • IPC • DB Logic        │
└──────────────────┬──────────────────┘
                   │
                   ▼
┌─────────────────────────────────────┐
│             SQLite                  │
│        Local Inventory Data         │
└─────────────────────────────────────┘
```

This architecture ensures that the React renderer does not directly access Node.js or SQLite. Instead, the frontend communicates through a controlled API exposed by the preload process.

---

## 📁 Project Structure

```text
inventory-management-system/
│
├── src/
│   │
│   ├── main/
│   │   ├── db.ts
│   │   ├── index.ts
│   │   └── products.ts
│   │
│   ├── preload/
│   │   ├── index.ts
│   │   └── index.d.ts
│   │
│   └── renderer/
│       └── src/
│           ├── components/
│           ├── pages/
│           ├── assets/
│           └── ...
│
└── package.json
```

### `src/main/`

Contains the **Electron main process** and backend/database logic.

* `db.ts` — SQLite connection and database/table initialization
* `index.ts` — Electron application lifecycle and IPC handler setup
* `products.ts` — Inventory queries and product-related database operations

### `src/preload/`

Provides the secure communication bridge between the renderer and main processes.

* `index.ts` — Exposes approved functionality through `window.api`
* `index.d.ts` — TypeScript declarations for the exposed API

### `src/renderer/`

Contains the **React frontend application**, including UI components, pages, assets, and application logic.

---

## 💻 Getting Started

### Prerequisites

Make sure you have the following installed:

* **Node.js 18 or higher**
* **npm**

### 1. Clone the Repository

```bash
git clone https://github.com/waheedx02/Inventory-Management-System.git

cd Inventory-Management-System
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Application

Run the application in development mode:

```bash
npm run dev
```

The Electron application will launch with **Vite Hot Module Replacement (HMR)**, providing a fast development workflow.

---

## 🛠️ Build for Production

Create a production build of the desktop application with:

```bash
npm run build
```

The build process:

1. Compiles the TypeScript code
2. Builds the React frontend with Vite
3. Packages the Electron application
4. Generates the configured desktop installer/package

Depending on the configured Electron builder, the application can generate packages such as:

```text
.exe
.msi
```

---

## 🔒 Security Architecture

Security is an important part of the application's Electron architecture.

### Context Isolation

Electron **Context Isolation** is enabled:

```text
contextIsolation: true
```

This prevents the renderer process from directly accessing Electron or Node.js internals.

### Node.js Integration

Node.js integration is disabled in the renderer process.

As a result, the React application cannot directly access Node.js APIs.

### Secure IPC Bridge

The application uses a controlled API exposed through the preload script instead of exposing Node.js directly to the renderer.

```text
React UI
   │
   ▼
window.api
   │
   ▼
Preload Script
   │
   ▼
Electron IPC
   │
   ▼
Main Process
   │
   ▼
SQLite
```

Only explicitly defined functionality is exposed to the renderer through the IPC bridge.

### Local Data Storage

The SQLite database is stored in Electron's user data directory:

```javascript
app.getPath('userData')
```

This provides an application-specific location for persistent inventory data and allows the database to remain available across application restarts and updates.

---

## 📌 Key Concepts Demonstrated

This project demonstrates practical experience with:

* ⚛️ **React** application development
* 🔷 **TypeScript** and type-safe development
* ⚡ **Vite** development tooling
* 🖥️ **Electron** desktop application development
* 🟢 **Node.js** main-process architecture
* 🗄️ **SQLite** database integration
* 🔄 **Inter-Process Communication (IPC)**
* 🔐 **Electron security practices**
* 🏗️ **Multi-process application architecture**
* 💾 **Persistent local data storage**

---

## 🎯 Purpose

This project was built to explore how modern web technologies can be combined with Electron to create a **fully functional desktop application** with a local database and secure process architecture.

It demonstrates not only frontend development, but also experience with **desktop application architecture, database integration, IPC communication, and application security**.

---

## 📄 License

This project is available for **educational and portfolio purposes**.