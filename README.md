# 📦 Inventory Management System

A modern **desktop inventory management application** built with **React, TypeScript, Node.js, SQLite, and Electron**. The application provides a reliable local solution for managing inventory data while maintaining a secure separation between the frontend and backend processes.

## 🚀 Tech Stack

| Technology          | Purpose                                |
| ------------------- | -------------------------------------- |
| ⚛️ **React 18**     | Frontend user interface                |
| 🔷 **TypeScript**   | Type-safe application development      |
| ⚡ **Vite**          | Frontend development and build tooling |
| 🖥️ **Electron**    | Cross-platform desktop runtime         |
| 🟢 **Node.js**      | Backend/Main process                   |
| 🗄️ **SQLite3**     | Local database                         |
| 🔐 **Electron IPC** | Secure communication between processes |

---

## ✨ Features

* 📦 Manage inventory products
* 🗄️ Persistent local data storage with SQLite
* ⚡ Fast and responsive React interface
* 🔄 Real-time communication between renderer and main processes
* 🔐 Secure Electron architecture with Context Isolation
* 💾 Data persists across application updates
* 🖥️ Desktop application experience powered by Electron

---

## 🏗️ Architecture

The application follows Electron's multi-process architecture:

```text
┌─────────────────────────────────────┐
│           React Renderer            │
│       User Interface & Logic        │
└──────────────────┬──────────────────┘
                   │
                   │ window.api
                   ▼
┌─────────────────────────────────────┐
│          Preload Process             │
│     Secure Electron IPC Bridge      │
└──────────────────┬──────────────────┘
                   │
                   │ IPC
                   ▼
┌─────────────────────────────────────┐
│           Electron Main             │
│   Node.js • IPC • Database Logic    │
└──────────────────┬──────────────────┘
                   │
                   ▼
┌─────────────────────────────────────┐
│             SQLite                  │
│        Local Inventory Data         │
└─────────────────────────────────────┘
```

This architecture keeps Node.js and database access isolated from the React renderer while exposing only the functionality required by the frontend.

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

### Main Directories

#### `src/main/`

Contains the **Node.js/Electron main process**.

* `db.ts` — SQLite connection and database/table initialization
* `index.ts` — Electron application lifecycle and IPC handler setup
* `products.ts` — Database queries and inventory operations

#### `src/preload/`

Contains the secure bridge between the renderer and main processes.

* `index.ts` — Exposes approved IPC functions through `window.api`
* `index.d.ts` — TypeScript declarations for the exposed API

#### `src/renderer/`

Contains the **React frontend application**, including components, pages, assets, and UI logic.

---

## 💻 Getting Started

### Prerequisites

Make sure you have the following installed:

* **Node.js v18 or higher**
* **npm**

### 1. Clone the Repository

```bash
git clone https://github.com/waheedx02/Inventory-Management-System
cd inventory-management-system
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

The Electron application will launch with **Vite Hot Module Replacement (HMR)** for a faster development workflow.

---

## 🛠️ Build for Production

To compile the application and generate the production desktop package:

```bash
npm run build
```

The build process:

1. Compiles the TypeScript code
2. Builds the React frontend with Vite
3. Packages the Electron application
4. Generates the appropriate desktop installer/package

Depending on the configured Electron builder, this can produce packages such as:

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

### Node Integration

Node.js integration is **disabled** in the renderer process.

The React application therefore cannot directly access Node.js APIs.

### Secure IPC Bridge

Instead of exposing Node.js directly to React, the application uses a controlled API exposed through the preload script:

```text
React UI
   ↓
window.api
   ↓
Preload Script
   ↓
Electron IPC
   ↓
Main Process
   ↓
SQLite
```

Only explicitly defined IPC channels are exposed to the renderer.

### Local Data Storage

The SQLite database is stored in Electron's user data directory:

```text
app.getPath('userData')
```

This allows inventory data to persist locally across application restarts and application updates.

---

## 📌 Key Concepts Demonstrated

This project demonstrates practical experience with:

* ⚛️ React application development
* 🔷 TypeScript
* ⚡ Vite
* 🖥️ Electron desktop application development
* 🟢 Node.js backend processes
* 🗄️ SQLite database integration
* 🔄 Inter-Process Communication (IPC)
* 🔐 Electron security practices
* 🏗️ Multi-process application architecture
* 💾 Persistent local data storage

---

## 📄 License

This project is available for educational and portfolio purposes.