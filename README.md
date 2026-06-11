# Sri Amma Nanna Temple Constructions - Full Stack Website

This is a ready-to-run multi-page website with backend, database, and working enquiry form.

## Pages included

- Home: `/`
- Charitable Trust: `/charitable-trust.html`
- About Us: `/about-us.html`
- Our Projects: `/our-projects.html`
- Gallery: `/gallery.html`
- Contact Us with working enquiry form: `/contact-us.html`
- Admin enquiry viewer: `/admin.html`

## Technology

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js + Express
- Database: SQLite
- Email notifications: Optional using SMTP/Nodemailer

## Important hosting note

GitHub Pages can host only static frontend files. It cannot run Node.js, Express, SQLite, or a database.

For a fully working enquiry form, use one of these options:

1. Run locally from VS Code for presentation.
2. Push to GitHub and deploy the full project on Render, Railway, VPS, or any Node.js hosting.
3. Keep frontend on GitHub Pages and deploy backend separately, then change the API URL in `public/assets/js/main.js`.

The easiest presentation setup is local VS Code. The easiest full deployment from GitHub is Render.

---

## Local setup from scratch using VS Code

### 1. Install required software

Install these on your system:

- Node.js LTS version
- Git
- Visual Studio Code

Check installation:

```bash
node -v
npm -v
git --version
```

### 2. Open project in VS Code

Extract this ZIP file. Open the extracted folder in VS Code.

The folder should contain:

```text
server.js
package.json
database.js
.env.example
public/
```

### 3. Create environment file

Copy `.env.example` and rename the copy to `.env`.

On Mac/Linux:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
copy .env.example .env
```

Edit `.env`:

```env
PORT=3000
ADMIN_PASSWORD=your-strong-password
DATABASE_FILE=./data/enquiries.sqlite
```

### 4. Install dependencies

```bash
npm install
```

### 5. Start the website

```bash
npm start
```

Open in browser:

```text
http://localhost:3000
```

### 6. Test enquiry form

Go to:

```text
http://localhost:3000/contact-us.html
```

Submit a sample enquiry. It will be saved into:

```text
data/enquiries.sqlite
```

### 7. View enquiries in admin page

Go to:

```text
http://localhost:3000/admin.html
```

Enter the `ADMIN_PASSWORD` from your `.env` file.

---

## Optional email notification setup

The enquiry form works without email because it saves to SQLite. If you want email alerts also, fill these values in `.env`:

```env
SMTP_HOST=smtp.yourmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@example.com
SMTP_PASS=your-email-app-password
MAIL_FROM="Sri Amma Nanna Website <your-email@example.com>"
MAIL_TO=owner-email@example.com
```

For Gmail, use an App Password, not your normal Gmail password.

---

## Push to GitHub from VS Code terminal

### 1. Create a GitHub repository

Create a new empty repository on GitHub. Example name:

```text
sri-amma-nanna-temple-constructions
```

Do not add README, .gitignore, or license on GitHub if your local project already has them.

### 2. Initialize Git locally

Inside the project folder:

```bash
git init
git add .
git commit -m "Initial full stack website with enquiry form"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/sri-amma-nanna-temple-constructions.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.

---

## Deploy full website on Render from GitHub

### 1. Push the project to GitHub

Complete the GitHub push steps above first.

### 2. Create Render web service

On Render:

- New +
- Web Service
- Connect your GitHub repository
- Environment: Node
- Build Command:

```bash
npm install
```

- Start Command:

```bash
npm start
```

### 3. Add environment variables on Render

Add:

```env
NODE_ENV=production
ADMIN_PASSWORD=your-strong-password
DATABASE_FILE=./data/enquiries.sqlite
SITE_URL=https://your-render-url.onrender.com
```

Optional email variables can also be added.

### 4. Open deployed website

Render will give a live URL. Example:

```text
https://sri-amma-nanna-temple-constructions.onrender.com
```

Use that URL for presentation or client review.

### Important database note for Render

Free Render storage may not be permanent for SQLite. For demo/presentation it is fine. For production, use persistent disk or switch to PostgreSQL.

---

## Files to edit before final publishing

Update these placeholders in the HTML pages:

- Phone number
- WhatsApp number
- Email ID
- Exact address
- Google Maps embed
- Real project photos
- Charitable trust registration details
- Donation/bank/UPI details, only if legally verified

---

## Backend API endpoints

### Submit enquiry

```http
POST /api/enquiries
```

JSON body:

```json
{
  "name": "Customer Name",
  "phone": "+91 99999 99999",
  "email": "customer@example.com",
  "service": "Temple Construction",
  "message": "Project details here"
}
```

### View enquiries

```http
GET /api/admin/enquiries
```

Header:

```http
x-admin-password: your-admin-password
```

---

## Suggested production upgrades

Before using this for real business leads, consider these upgrades:

- PostgreSQL instead of SQLite
- Proper admin login sessions
- reCAPTCHA or Cloudflare Turnstile spam protection
- WhatsApp click-to-chat integration
- Google Maps embed
- Project gallery with real images
- Legal pages: Privacy Policy and Terms
- SSL custom domain setup
