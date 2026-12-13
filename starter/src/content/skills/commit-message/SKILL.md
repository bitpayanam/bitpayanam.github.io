---
name: commit-message
description: Write a commit message for the staged changes - a short subject saying what changed, then why, in a few lines. Use when asked to commit, or to describe a change.
metadata:
  version: "1"
  status: "new"
  stage: "Build"
  area: "Writing; Code"
  input: "The staged changes"
  output: "A subject under 60 characters; A body that says why"
  example: "/commit-message"
---

# Commit message

Demo skill (CC0): replace it with your own, or delete the folder.

1. Read the staged diff.
2. Subject: what changed, in the imperative, under 60 characters, no full stop.
3. Body: why it changed and anything a reviewer should know, wrapped at 72 characters.
4. Show the message and ask before committing.
