EVENTVERSE – Modern HTML/CSS/JavaScript project

START:
1. Extract this ZIP.
2. Open the folder in VS Code.
3. Open index.html with the Live Server extension (recommended).

DEMO ADMIN:
Email: admin@eventverse.demo
Password: Admin123!

TEST:
1. Sign in as demo admin and create an event in Admin.
2. Log out, then create a participant account with Sign up.
3. Discover the event and register.
4. Open My tickets and view the QR pass.
5. Sign in as admin again to see dashboard totals.

FILES:
index.html = webpage structure and dialogs
style.css = responsive design
script.js = account demo, event management, registration, QR ticket and localStorage

IMPORTANT LIMITATIONS:
This is a frontend-only educational demo. User accounts and passwords are stored in browser localStorage in plain text. Do not use real passwords or sensitive personal information. Admin permissions are checked in client-side JavaScript and are not secure. Data is only saved in the current browser profile, not shared across devices. The QR code is a demonstration pass; real ticket validation requires a secure backend. QRCode.js and Google Fonts load from online CDNs, so internet is needed for those assets.

For a real deployment, use a backend/database, hashed passwords, server-side authorization, and server-side QR check-in validation.
