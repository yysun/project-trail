# One ProjectTrail library per user

A developer moving between repositories should be able to invoke the same skill and CLI, use the same projects and reopen the same running Studio without remembering its port or the ProjectTrail checkout.

- [x] Install the CLI and skill for this macOS account. Resolve them outside the checkout, keep the repository entry points working, and do not overwrite unrelated installations.
- [x] Keep one private library under ~/.project-trail by default. Keep the workspace format, IDs, evidence and revisions unchanged. Preserve TRAIL_HOME isolation. The calling directory affects relative project paths only. No automatic registration, history reads or sample import.
- [x] Record live server information in a private server.json alongside workspace.json. Discover and reuse a healthy matching loopback server across projects, including a manually started development server and one on a custom port. Return the requested scoped link.
- [x] Recover from missing or stale runtime information and concurrent opens without touching unrelated servers or trusting arbitrary URLs, files or PIDs. Retain explicit port conflict behavior and existing browser protections.
- [x] Verify the global installation, actual server and cross-directory workflow, isolated failure cases and existing checks. Document everyday use, storage, installation and recovery.

No migration, account service, system daemon, separate distribution package or background synchronization. This changes the repository-only installation decision in shared-project-trail. Its recorded workflow remains historical. No living docs to supersede. No blocking questions.
