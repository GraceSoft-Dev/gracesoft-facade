# Changesets

Every user-facing change to `@gracesoft-dev/facade` needs a changeset:

```bash
pnpm changeset
```

Pick the SemVer bump (patch / minor / major) and describe the change. Breaking changes must include migration notes.
`pnpm changeset version` turns pending changesets into `CHANGELOG.md` entries and bumps the version.
