# Academic Personal Website for Dr.-Ing. Jan Philipp Thoma

> High-performance, modern, and responsive academic website promoting research in computer systems, microarchitectural security, CPU design, and hardware cryptography. Ready for one-click deployment on **GitHub Pages** with custom domain **`janthoma.de`**.

---

## 🚀 Features

- **⚡ Zero Build Dependencies**: Built with clean, semantic HTML5, modern CSS3 variables, and lightweight vanilla JavaScript. No node modules, no webpack, no fragile static-site generator configurations.
- **🌓 Dark & Light Modes**: Seamless theme switcher honoring system preference (`prefers-color-scheme`) and saving user preferences in `localStorage`.
- **🔍 Real-Time Publication Search & Filtering**:
  - Live search across titles, co-authors, venues, years, abstracts, and tags.
  - Category filter pills: *Featured*, *Microarchitecture & Caches*, *Spectre & Transient Execution*, *Hardware Cryptography & PQC*, *ISA Extensions*.
- **📚 100% Complete Publication List**:
  - Automatically assembled from DBLP (`https://dblp.org/pid/271/4264.html`).
  - One-click copyable BibTeX snippets with copy-to-clipboard toast feedback.
  - Expandable abstracts for all papers.
  - Direct links to DBLP and official publisher DOIs.
  - Downloadable raw BibTeX file (`publications.bib`).
- **🎓 Ph.D. Dissertation Spotlight**: Features doctoral thesis *"Hardware Designs for Secure Microarchitectures"* (Ruhr-Universität Bochum, supervised by Prof. Dr.-Ing. Tim Güneysu, examined with Prof. Dr. Yuval Yarom and Prof. Dr. Daniel Gruss).
- **🌐 GitHub Pages & Custom Domain Ready**:
  - `CNAME` file pre-configured for `janthoma.de`.
  - `.nojekyll` file included to prevent Jekyll build bypasses.
  - Automated deployment workflow via GitHub Actions (`.github/workflows/deploy.yml`) or direct branch deployment.
  - SEO-ready metadata, Open Graph preview tags, and Schema.org JSON-LD structured data.

---

## 📁 Repository Structure

```text
janthoma-website/
├── .github/
│   └── workflows/
│       └── deploy.yml          # Automated GitHub Actions Pages deployment
├── assets/
│   ├── css/
│   │   └── style.css           # Modern academic stylesheet with dark/light theme
│   ├── js/
│   │   └── main.js             # Filter, search, BibTeX copy, theme logic
│   └── images/
│       ├── avatar.svg          # Stylized silicon / microchip profile graphic
│       └── favicon.svg         # Clean browser tab favicon
├── CNAME                       # Domain declaration: janthoma.de
├── .nojekyll                   # Bypasses Jekyll on GitHub Pages
├── index.html                  # Main academic portfolio page
├── publications.bib            # Full BibTeX database of all publications
├── robots.txt                  # Search engine crawling rules
├── sitemap.xml                 # XML sitemap for Google Scholar & search engines
└── README.md                   # This documentation guide
```

---

## 🚢 Quick Deployment to GitHub Pages

### Step 1: Initialize Git and Push to GitHub

In your terminal, navigate to this project folder:

```bash
cd /Users/janthoma/.gemini/antigravity/scratch/janthoma-website
```

Create a new repository on [GitHub](https://github.com/new). You can name it either:
- **`jan-thoma.github.io`** (standard user/organization site), or
- **`janthoma.de`** (custom repo name).

Then connect and push:

```bash
# Initialize git if not already initialized
git init -b main
git add .
git commit -m "Initial commit: Academic website for Dr.-Ing. Jan Philipp Thoma"

# Link to your GitHub repository (replace with your GitHub username)
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/<YOUR_REPO_NAME>.git

# Push to GitHub
git push -u origin main
```

---

### Step 2: Configure GitHub Pages Settings

1. On GitHub, navigate to your repository's **Settings** tab.
2. In the left sidebar, click **Pages** (under the "Code and automation" section).
3. Under **Build and deployment**:
   - **Option A (Recommended with GitHub Actions):**
     - Source: Select **GitHub Actions**. (The `.github/workflows/deploy.yml` will automatically deploy on every push).
   - **Option B (Direct Branch Deployment):**
     - Source: Select **Deploy from a branch**.
     - Branch: Select **`main`** / Folder: **`/ (root)`**. Click **Save**.
4. Under **Custom domain**:
   - Verify that **`janthoma.de`** is populated (GitHub automatically detects it from the `CNAME` file).
   - Check the box **"Enforce HTTPS"** (GitHub will provision a free Let's Encrypt TLS certificate; this may take a few minutes after DNS propagates).

---

### Step 3: Configure DNS for `janthoma.de`

Log in to your domain registrar / DNS provider for `janthoma.de` and add the standard GitHub Pages records:

#### 1. Apex Domain (A Records)
Add four **A** records for `@` (or `janthoma.de`):
```text
Host: @    Type: A    Value: 185.199.108.153
Host: @    Type: A    Value: 185.199.109.153
Host: @    Type: A    Value: 185.199.110.153
Host: @    Type: A    Value: 185.199.111.153
```

*(Optional) IPv6 (AAAA Records):*
```text
Host: @    Type: AAAA   Value: 2606:50c0:8000::153
Host: @    Type: AAAA   Value: 2606:50c0:8001::153
Host: @    Type: AAAA   Value: 2606:50c0:8002::153
Host: @    Type: AAAA   Value: 2606:50c0:8003::153
```

#### 2. Subdomain `www` (CNAME Record)
Add a **CNAME** record to redirect `www.janthoma.de` to your GitHub Pages:
```text
Host: www    Type: CNAME    Value: <YOUR_GITHUB_USERNAME>.github.io.
```

---

## 💻 Local Preview

To test or preview the website locally on your computer:

```bash
cd /Users/janthoma/.gemini/antigravity/scratch/janthoma-website
python3 -m http.server 8000
```

Then open your browser to [http://localhost:8000](http://localhost:8000).

---

## ✏️ Customization & Updates

- **Adding a Photo / Headshot:**
  Place your photo (e.g. `profile.jpg`) into `assets/images/` and update line 133 in `index.html`:
  ```html
  <img src="assets/images/profile.jpg" alt="Jan Philipp Thoma" class="avatar-image">
  ```
- **Adding a New Publication:**
  1. Add a new `<article class="publication-card" ...>` block in `index.html`.
  2. Add the corresponding BibTeX entry in `publications.bib`.
- **Updating Links or Profiles:**
  All contact and social links (DBLP, GitHub, Scholar, Email) are prominently accessible in the Hero section and the Contact section in `index.html`.
