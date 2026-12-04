# Design Taste Frontend skill

The project installs the upstream `design-taste-frontend` skill as a pinned Git submodule.

- Upstream: https://github.com/Leonxlnx/taste-skill
- Pinned commit: 952435f63acece7d2fcb4b4d3c1786c1c43603e0
- Skill entrypoint: `.agents/skills/design-taste-frontend/SKILL.md`

After cloning this repository, initialise the skill with:

```sh
git submodule update --init --recursive
```

The skill entrypoint and its `assets`, `library`, `references`, and `scripts` directories are symlinked to the pinned upstream skill. Keep the upstream source intact; do not fork or selectively rewrite its checker rules.
