# Publishing WhisperPost v2.0.0

The archive contains the project files at its root. To publish the full version while preserving the existing Git history:

1. Clone `https://github.com/harshithapalaka9-del/WhisperPost.git`.
2. Extract the contents of this archive directly into the cloned `WhisperPost` folder and allow files to be overwritten.
3. From that folder, run:

```powershell
git status
git add -A
git commit -m "Release WhisperPost v2.0.0"
git push origin main
git tag -a v2.0.0 -m "WhisperPost v2.0.0"
git push origin v2.0.0
```

4. Wait for GitHub Pages to finish deploying, then verify:
   `https://harshithapalaka9-del.github.io/WhisperPost/`

The commit updates the existing `main` branch rather than replacing repository history. The tag marks the v2.0.0 source release.
