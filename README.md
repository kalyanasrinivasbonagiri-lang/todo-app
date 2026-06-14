# TaskFlow AI 🚀

TaskFlow AI is a modern, production-quality productivity dashboard and advanced todo manager built with React, TypeScript, Vite, Tailwind CSS, and Chart.js.

## ✨ Features

- **Advanced Task Management**: Create, edit, and delete tasks with comprehensive properties (title, description, due date, priority, category).
- **Kanban Board**: Drag-and-drop tasks between columns (To Do, In Progress, Completed).
- **Analytics Dashboard**: Rich visual insights into your productivity using Chart.js.
  - Weekly task completion line chart
  - Category distribution doughnut chart
  - Priority and status bar charts
  - Completion rate tracking
- **Smart Filtering & Sorting**: Filter by category, priority, or status. Sort by due date, priority, or creation date. Search across task titles and descriptions.
- **Local Persistence**: All tasks and preferences (like theme) are instantly saved to the browser's LocalStorage. No database required.
- **Dark/Light Mode**: Full theme support with a premium, sleek aesthetic.
- **Responsive Design**: Works perfectly across desktop, tablet, and mobile devices.

## 🛠️ Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Charts**: Chart.js + react-chartjs-2
- **State/Storage**: React Context API + LocalStorage API

## 📂 Folder Structure

```
todo-app/
├── public/                 # Static assets (favicon, etc.)
├── src/
│   ├── components/         # Reusable UI building blocks
│   │   ├── dashboard/      # Analytics charts and stat cards
│   │   ├── layout/         # Top Navbar with search and view toggles
│   │   ├── tasks/          # Kanban Board, List View, Task Cards, and Filters
│   │   └── ui/             # Badges, Empty States, and Toast notifications
│   ├── context/            # React Contexts (TaskContext, ThemeContext)
│   ├── pages/              # High-level views (TasksPage)
│   ├── types/              # TypeScript interface definitions
│   ├── utils/              # Helper functions and Mock Data
│   ├── App.tsx             # Main application wrapper and router
│   ├── main.tsx            # Entry point
│   └── index.css           # Global CSS, Tailwind import, custom animations
├── index.html              # HTML entry point with SEO tags
├── package.json            # Dependencies and npm scripts
├── tailwind.config.js      # Tailwind configuration
└── vite.config.ts          # Vite configuration including GitHub pages base path
```

## 🚀 Installation & Setup

1. **Ensure you have Node.js installed** (v18+ recommended).
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Run the development server**:
   ```bash
   npm run dev
   ```
4. **Open your browser**:
   Navigate to `http://localhost:5173` (or the port Vite provides) to see the app.

## 📦 GitHub Pages Deployment

The application is pre-configured to be deployed easily to GitHub pages using the `gh-pages` package.

1. In `vite.config.ts`, change the `base` property from `'/todo-app/'` to match your GitHub repository name (e.g., `'/my-repo/'`).
2. In `package.json`, update the `homepage` field to reflect your GitHub username and repository:
   ```json
   "homepage": "https://<your-username>.github.io/<your-repo-name>"
   ```
3. Run the deployment command:
   ```bash
   npm run deploy
   ```
   *This command will automatically run `npm run build` and push the built assets to the `gh-pages` branch on your GitHub repository.*
4. Ensure your GitHub repository settings under **Pages** are set to deploy from the `gh-pages` branch.
