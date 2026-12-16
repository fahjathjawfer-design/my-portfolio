# Fahjath Jawfer — BICT (Hons) Portfolio

Static portfolio website configured for publishing to GitHub Pages at:
**`https://fahjathjawfer-design.github.io/`**

All pages, images, CV PDF, and certificate PDFs are bundled as static files in `dist/` and work without a backend server or private API keys.

---

## Included Static Assets

- `dist/index.html` — Portfolio page with bundled CSS and JavaScript
- `dist/images/` & hashed `dist/assets/` — Profile photo, project preview, and certificate thumbnails
- `dist/assets/CV.pdf` — Downloadable CV
- `dist/assets/aistudio/` — Attached certificate PDFs (`Python for Beginners` and `Python Programming`)
- `dist/.nojekyll` — Ensures GitHub Pages serves all static files directly

> **Note on the Contact Form:** Because GitHub Pages hosts static files without a backend server, submitting the contact form validates the message in the browser and opens the visitor's email client (`mailto:fahjathjawfer01@gmail.com`) with a pre-filled subject and body. No server or private API keys are required.

---

## 1. Build the Static Site Locally

Make sure you have **Node.js (v18 or newer)** and **npm** installed.

```bash
# 1. Install dependencies
npm install

# 2. Build static files into ./dist
npm run build

# 3. (Optional) Preview the static ./dist build locally without any backend server
npm run preview
```

After running `npm run build`, the ready-to-publish static website is generated inside the **`dist/`** directory.

---

## 2. Publish with GitHub Pages (`fahjathjawfer-design.github.io`)

### Option A: Automatic Publishing via GitHub Actions (Recommended)

This project includes `.github/workflows/deploy.yml`, which automatically runs `npm run build` and deploys `dist/` whenever you push to `main`.

1. Create a GitHub repository named **`fahjathjawfer-design.github.io`** under your GitHub account (`fahjathjawfer-design`).
2. Push this project to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial static portfolio for GitHub Pages"
   git branch -M main
   git remote add origin https://github.com/fahjathjawfer-design/fahjathjawfer-design.github.io.git
   git push -u origin main
   ```
3. In your repository on GitHub, open **Settings → Pages**.
4. Under **Build and deployment → Source**, select **GitHub Actions**.
5. Once the workflow in the **Actions** tab completes, your live site will be available at **`https://fahjathjawfer-design.github.io/`**.

---

### Option B: Manual Publishing of Generated `dist/` Files

If you prefer to build locally and upload only the generated static files:

1. Run `npm install && npm run build`.
2. Verify that `dist/` contains `index.html`, `.nojekyll`, `assets/`, and `images/`.
3. Push **only the contents of `dist/`** to the root of the **`fahjathjawfer-design.github.io`** repository (for example, using Git or uploading the contents of `dist/` into the repository root on `main`):
   ```bash
   cd dist
   git init
   git add .
   git commit -m "Publish static portfolio build"
   git branch -M main
   git remote add origin https://github.com/fahjathjawfer-design/fahjathjawfer-design.github.io.git
   git push -f origin main
   ```
4. In GitHub **Settings → Pages**, set **Source** to **Deploy from a branch**, select branch **`main`** and folder **`/ (root)`**, then click **Save**.
5. Visit **`https://fahjathjawfer-design.github.io/`** once deployment finishes.
