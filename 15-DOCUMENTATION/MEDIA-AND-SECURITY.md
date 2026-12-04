# Media and security

- Never put API tokens, credentials, client personal data or private footage in Git.
- `.gitignore` excludes common secrets, raw media and large production formats.
  Existing tracked skill assets are preserved; ignore rules do not untrack them.
- Prefer external storage for raw footage, audio stems, model weights and renders.
  Keep a manifest with relative filename, external location, checksum, licence and owner.
- GitHub Releases can hold public release binaries. For necessary versioned binary
  source assets, install Git LFS and track only agreed project-specific paths. LFS is
  optional and NOT configured globally; storage and bandwidth limits may apply.
- Record asset provenance and generation model/seed/prompt for AI work. Confirm rights.
- A public repository exposes files even when excluded from the Pages artifact.
  Do not use `12-CLIENT-PROJECTS` for confidential data in a public repository.
- The dashboard has no authentication, uploads, generation API or remote project writer.
  These would require a separately designed secure service. Do not put keys in browser JS.
- Existing skills are reference content; copying them does not install their CLIs or
  authorize their third-party services. Follow tool-specific setup only when needed.
