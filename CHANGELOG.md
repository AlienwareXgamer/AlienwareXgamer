# Changelog

All notable changes to this GitHub profile repository are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Changed
- Pending LinkedIn profile handle update in `README.md`.

## [2027-01-02]

### Added
- Theme-aware `<picture>` dark/light SVG support (`assets/banner-light.svg`, `assets/footer-light.svg`) and subtle wave animation in `assets/footer.svg` and `assets/footer-light.svg`.
- Collapsible `Architecture & Highlights` `<details>` drawers inside Featured Engineering project cards.
- GitHub Actions workflow (`.github/workflows/update-profile.yml`) and Node.js scripts (`.github/scripts/update-activity.mjs`, `.github/scripts/update-guestbook.mjs`) for:
  - Theme-aware contribution snake generation (`output` branch).
  - Scheduled Live Activity feed updates in `README.md`.
  - Issue-triggered Interactive Guestbook in `README.md`.

### Fixed
- Replaced broken `github-readme-stats-sigma-five.vercel.app` URLs in `README.md` with `github-stats-extended.vercel.app` for the GitHub Stats and Top Languages cards.
- Removed duplicated Live Activity and Interactive Guestbook sections in `README.md`.
- Fixed CSS3 badge icon (`logo=css3` -> `logo=css`), footer SVG wave edge clipping (`M -40 24 ... T 1240 24`), and guestbook row preservation in `update-guestbook.mjs`.
- Added `concurrency` + `git pull --rebase` in `update-profile.yml`, and extended `<picture>` dark/light theme support to all profile widgets.
- Added personal "At a Glance" intro, commented out placeholder LinkedIn badge, added public flagship cards (`ugreen-custom-driver`, `ATTENDANCE SYSTEM`) with status tags, formatted Live Activity as a centered Markdown table, tucked Waveform/Streak into an Extended Telemetry `<details>` drawer, and added theme-aware SVG section dividers (`assets/divider.svg`, `assets/divider-light.svg`) + light-mode hero/guestbook badges.
- Synced `ATTENDANCE SYSTEM` card URL, description, tech stack, and highlights with `AlienwareXgamer/ATTENDANCE-SYSTEM`.

## [2026-12-16]

### Added
- Custom SVG hero banner (`assets/banner.svg`) and footer (`assets/footer.svg`).
- Engineering Focus summary table covering Full-Stack & Mobile, Systems & Native Desktop, and Infrastructure & Security.
- Featured Engineering project cards (ASUS TUF Application Optimizer, Enterprise Biometric DTR Platform, Local-First Hotel PMS, Enterprise LAN & Wi-Fi 7 Mesh Overhaul).
- Collapsible 40-item Tech Matrix alongside the Core Arsenal icon strip.
- GitHub Telemetry section with activity graph, stats, top languages, and streak widgets.

### Changed
- Redesigned `README.md` layout and updated contact email to `francisallen148@gmail.com`.
