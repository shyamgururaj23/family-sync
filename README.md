# Family Sync

A shared family dashboard for tracking tasks, managing schedules, and checking the weather. Built with Next.js and Firebase.

![License](https://img.shields.io/badge/license-MIT-blue.svg)

## Features

- **Shared Tasks**: Real-time task list for the whole family.
- **Drag & Drop**: Easily reorganize tasks and dashboard widgets.
- **Schedule**: Shared calendar for tracking kids' activities and appointments.
- **Weather Widget**: Live local weather updates.
- **Google Authentication**: Secure sign-in to protect family data.
- **Personalized Greeting**: Welcomes users by name.
- **Mobile Responsive**: Works great on phones and tablets.

## Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Database**: [Firebase Firestore](https://firebase.google.com/docs/firestore) (Real-time NoSQL)
- **Authentication**: Firebase Authentication (Google Provider)
- **Styling**: Vanilla CSS Modules (Glassmorphism design)
- **Drag & Drop**: `@dnd-kit`
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+ installed.
- A Firebase Project (Free tier is fine).

### 1. Clone the Repository

```bash
git clone https://github.com/shyamgururaj23/family-sync.git
cd family-sync
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Firebase Configuration

1.  Go to [Firebase Console](https://console.firebase.google.com/).
2.  Create a new project.
3.  **Authentication**: Enable **Google** provider.
4.  **Firestore**: Create a database (Start in **Test Mode** initially, then apply rules below).
5.  **Project Settings**: Look for the "SDK Setup and Configuration" (Web app) to find your API keys.

### 4. Environmental Variables

Create a `.env.local` file in the root directory and add your Firebase keys:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### 5. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Deployment (Vercel)

The easiest way to deploy is using the Vercel CLI.

1.  **Install Vercel CLI**:
    ```bash
    npm install -g vercel
    ```

2.  **Deploy**:
    ```bash
    npx vercel --prod
    ```

3.  **Environment Variables**:
    You MUST add the environment variables from your `.env.local` to the Vercel Project Settings for the app to work in production.

4.  **Authorized Domains**:
    In Firebase Console > Authentication > Settings > Authorized domains, add your Vercel URL (e.g., `family-sync-yourname.vercel.app`).

## Security Rules

To ensure privacy, use the following Firestore Security Rules (found in `firestore.rules`). This restrict access to only logged-in users.

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Troubleshooting

- **"Not a function" error during build**: Ensure you are using `firebase` version `10.12.2` and `next` version `14.2.3` as specified in `package.json`.
- **Google Login closes immediately**: You haven't added the Vercel domain to the "Authorized Domains" list in Firebase.

## License

This project is licensed under the MIT License.
