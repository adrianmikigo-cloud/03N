# Project overview system

Edit `PROJECTS` in `assets/js/projects.js`. Reload the site after saving.

```js
{
  name: "Actual project name",
  category: "Websites",
  description: "A factual description",
  status: "Planned",
  preview: "", // local relative image path, or empty for a visual placeholder
  tech: ["HTML", "CSS", "JavaScript"],
  folder: "01-WEBSITES/actual-project",
  liveUrl: "", // only set after deployment has been verified
  githubUrl: "" // only set to a real repository
}
```

Statuses: Planned, In Progress, Completed, Experiment. Use category names exactly as
listed in `CATEGORIES`. Web Apps share the Websites view; Audio Studio shares Software
Lab; Client Projects and Experiments share Portfolio. All have separate directory links.
Each view supports case-insensitive text search, category and status filters. Empty
results are explicit. The Asset Library separately searches all 77 installed skills.

Add preview files to `assets/img/` and keep them small. Cards display the project path,
verified external URLs and technologies. Empty URLs do not create clickable links.
The New project dialog copies a local shell command; it cannot write files remotely.
No local-storage-only projects or fictional completed work are seeded.
