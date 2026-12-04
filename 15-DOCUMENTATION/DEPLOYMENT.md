# GitHub Pages deployment

The included `.github/workflows/pages.yml` publishes ONLY `index.html` and `assets/`.
It never deploys skills, source production areas, client files or documentation wholesale.
The repository itself may still be public: this is not a substitute for private storage.

1. Review and merge this working branch into the existing default branch `main`.
2. In GitHub → Settings → Pages → Build and deployment, select **GitHub Actions**.
3. In Actions, enable workflows if required. Push to `main`, or manually run
   **Deploy NATAN STUDIO** from the branch whose site you intend to publish.
4. Approve the `github-pages` environment deployment if your repository requires it.
5. Use the deployment URL returned by Actions. The expected project-site path is
   `https://adrianmikigo-cloud.github.io/03N/`, but it is NOT claimed to be live.
6. Verify the URL in a browser, then add it to the NATAN STUDIO registry `liveUrl`.
7. After merge, change `BRANCH` in `assets/js/app.js` from the working branch to `main`
   so folder links continue working if the working branch is removed.

Pages availability depends on repository visibility and GitHub account settings.
No domain, paid service, backend or API key is required. A custom domain is optional.
The workflow requires Pages enabled and Actions permission to create a deployment.
Local preview: `python3 -m http.server 8080 --bind 0.0.0.0`.
