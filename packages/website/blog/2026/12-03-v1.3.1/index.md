---
authors: garrettjstevens
---

# Version 1.3.1

We are excited to release version `v1.3.1` of Apollo 3. This is a small patch
release with a fix to editing features since `v1.3.0`.

<!-- truncate -->

## Bug fixes

### Dragging feature edges under a warning icon

When a check result warning icon (such as a splice site warning) was drawn on
top of a feature edge, such as the end of an exon, the icon blocked the mouse.
This meant the resize cursor didn't appear and you couldn't click and drag that
edge. Mouse events on the icon are now passed through to the display, so you can
drag the edge while still hovering over the icon to see its warning.

## For more information

For more details on any of the changes mentioned as well as many more changes
that have been made, please reference the associated GitHub issues.

- Bump zizmorcore/zizmor-action from 0.8.1 to 0.9.2 in the github-actions group
  by @dependabot[bot] in https://github.com/GMOD/Apollo3/pull/906
- Don't let warning icon block click-and-drag by @garrettjstevens in
  https://github.com/GMOD/Apollo3/pull/907

**Full Changelog**: https://github.com/GMOD/Apollo3/compare/v1.3.0...v1.3.1
