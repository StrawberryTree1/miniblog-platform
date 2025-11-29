
# 📝 Mini Blog Platform

A simple **Node.js + Express** app with **SQLite** for authentication and a protected dashboard.

---

## 📂 Project Structure

```
mini-blog-platform/
├─ routes/
│  ├─ auth.js          # Handles registration
│  └─ dashboard.js     # Handles login/logout/dashboard
├─ views/
│  ├─ index.ejs        # Home page
│  ├─ register.ejs     # Registration form
│  ├─ login.ejs        # Login form
│  └─ dashboard.ejs    # Protected dashboard page
├─ db.js               # Database connection + table creation
├─ server.js           # Main Express server
├─ package.json        # Project dependencies
└─ blog.db             # Auto-generated SQLite database
```

---

## 💻 How to Set Up the Project

### 1️⃣ Unzip the Project

Unzip the provided folder to any location on your computer.

---

### 2️⃣ Open in VS Code

1. Open **VS Code** → **File → Open Folder…**
2. Select the folder named `mini-blog-platform`.

---

### 3️⃣ Open the Terminal

* In VS Code, click **Terminal → New Terminal**
* You should see something like:

  ```
  PS C:\Users\YourName\mini-blog-platform>
  ```

  ✅ This means you’re inside the correct project folder.

---

## ⚙️ Environment Setup

### Step 1: Install Node.js

If you don’t already have it, download from [nodejs.org](https://nodejs.org/).
*(We already installed this in the lab—just verify the versions.)*

Check versions inside the terminal:

```bash
node -v
npm -v
```

---

### Step 2: Install Dependencies

Run this command in the terminal:

```bash
npm install
```

---

### Step 3: Start the Server

```bash
npm start
```
# or
```bash
node server.js
```

You should see:

```
Server running on port 3000
Connected to the SQLite database.
```

---

## 🌐 View the App

1. Open your browser and go to → **[http://localhost:3000](http://localhost:3000)**
2. Try the flow:

   * `/register` → Create an account
   * `/login` → Sign in
   * `/dashboard` → Access your profile
   * `/logout` → Log out

---

🔒 Security Notes
Passwords are stored securely (hashed) with bcrypt.
Sessions are used to keep users logged in.
In real deployments, use environment variables (like .env) to hide the session secret key.

🧩 Next Steps (for the next teammate)
Build role-based access or admin controls (you can use the role column in the users table).
Add profile editing or post creation routes.
Keep reusing the existing login session logic to protect new pages.
