# Firebase setup

The public portfolio can run without Firebase, but contact submissions and the protected admin area need Firebase configuration.

## 1. Create a Firebase project
1. Open https://console.firebase.google.com/ and create a project.
2. Add a Web App in Project Overview.
3. Copy its Firebase web configuration values into `.env.local` (use `.env.example` as the template).

## 2. Enable Authentication
1. In Firebase Console, open Authentication → Sign-in method.
2. Enable Email/Password.
3. Add your own admin user from Authentication → Users.

## 3. Create Firestore
1. Open Firestore Database and create a database.
2. Publish the rules from `firestore.rules`.
3. The contact form writes new records to the `enquiries` collection.

## 4. Admin access
The `/admin` route uses Firebase email/password authentication. For production, use Firebase custom claims or a strict allowlist in Firestore Security Rules to ensure only your account can read/update enquiries. Do not rely on hiding the route.

## 5. Run locally
```bash
npm install
cp .env.example .env.local
# Fill .env.local with your Firebase web app configuration
npm run dev
```

On Windows PowerShell, copy the env template with:
```powershell
Copy-Item .env.example .env.local
```

Never commit `.env.local`. The values in a Firebase web config are not server secrets, but database access must always be protected by Security Rules and Authentication.
