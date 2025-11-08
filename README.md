# GitHub User Finder

A focused, lightweight single-page app to search GitHub users and preview their profile and top repositories.

Why this project
- Fast, no-build UI that uses the public GitHub API.
- Clean, accessible layout for quick lookups and discovery.
- Human-written JavaScript and minimal footprint — easy to read and extend.

Features
- Search any GitHub username and view profile details: avatar, name, bio, location, repo count, followers, and following.
- See the user's top repositories (sorted by stars) — up to 8 shown for a tidy preview.
- Friendly error messages for "not found", rate limits, and network issues.

How to use
1. Open `index.html` in your browser (double-click or serve the folder). No build step required.
2. Enter a GitHub username in the search box and press Search or Enter.
3. Click repository names to open them on GitHub.

Run a quick local server (optional)
If you prefer to serve the site locally (recommended for some browsers):

PowerShell (Windows):

```powershell
# from the project folder
python -m http.server 8000
# open http://localhost:8000 in your browser
```

Mac / Linux:

```bash
# from the project folder
python3 -m http.server 8000
# open http://localhost:8000
```

Notes & limitations
- This app uses unauthenticated requests to the GitHub API. Unauthenticated rate limits are low (~60 requests per hour per IP). If you hit rate limits frequently, consider adding authenticated requests (not implemented to keep the project simple).
- Repositories are requested with `per_page=100` and the top 8 (by stars) are shown to keep the UI fast.

Development
- The main files are `index.html`, `styles.css`, and `github.js`.
- `github.js` is written in plain ES6 for simplicity and readability.

Possible improvements
- Add optional GitHub token support to raise rate limits.
- Add pagination or a "view all repos" option.
- Add a dark mode and subtle micro-interactions for extra polish.

License
MIT — feel free to use and adapt.
