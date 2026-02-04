# Field Review Web App

A modern, fast web application for soccer team managers to look up the status of their field requests.

## Features
- **Real-time Lookup**: Fetches data directly from your Google Sheet.
- **Search by Email**: Filter requests specifically for each manager.
- **Status Tracking**: Visual badges for Requested, Scheduled, Denied, and Pending statuses.
- **Premium UI**: Glassmorphism design with a soccer-focused aesthetic.

## Google Sheet Setup (Crucial)
To allow the app to read your data, you must:
1. Open your Google Sheet (`1AM6fMxr0aR7FHmmL4iQJCk7T_BzMTY17SyQdZ1xG-28`).
2. Go to **File > Share > Publish to web**.
3. In the dialog, select **Entire Document** and change "Web page" to **Comma-separated values (.csv)**.
4. Click **Publish**.

## Development
This app is built with:
- **React + Vite**
- **Framer Motion** (for smooth animations)
- **Lucide React** (for icons)
- **Vanilla CSS** (for styling)

## Local Setup
1. `npm install`
2. `npm run dev`
