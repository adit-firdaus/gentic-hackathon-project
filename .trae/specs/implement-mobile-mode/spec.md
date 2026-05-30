# Mobile Mode + Full Mobile-Friendly UI Spec

## Why
The OS currently lacks a responsive and touch-friendly experience on mobile devices. Adding a Mobile Mode that auto-detects touch devices or smaller screens and switches to a Windows Phone 8.1 inspired UI will greatly enhance usability.

## What Changes
- Add a new mobile state in `desktopState.ts` to manage the mobile mode and maximize window behaviors.
- Refactor `Desktop.tsx` to conditionally render mobile-friendly UI components (e.g., bottom navigation bar, full-screen Start Launcher with tiles, maximized windows).
- Add responsive CSS in `os.css` for mobile mode.
- Add a toggle in `SettingsApp.tsx` under Personalization to manually switch to Mobile Mode.
- Minor polish across apps (Pictures, Documents, Explorer) and icons for touch-friendly sizing.

## Impact
- Affected specs: UI responsiveness, Window management, Taskbar navigation
- Affected code: `src/os/desktopState.ts`, `src/components/os/Desktop.tsx`, `src/components/os/os.css`, `src/programs/settings/SettingsApp.tsx`, `src/components/os/icons.tsx`, and various app components.

## ADDED Requirements
### Requirement: Mobile Mode State
The system SHALL provide global state atoms (`mobileModeAtom`, `toggleMobileModeAtom`, `ensureMobileMaximizedAtom`) to manage the mobile mode and force windows to be maximized when in mobile mode.

### Requirement: Mobile UI Layout
The system SHALL provide a mobile-friendly layout when mobile mode is active, including:
- A bottom navigation bar with Start, Search, Recent Apps, and Mode toggle buttons.
- A full-screen Start menu with tappable live-style tiles.
- Hidden desktop icons.
- Maximized, full-screen windows for all opened applications.

### Requirement: Manual Toggle
The system SHALL allow users to manually toggle Mobile Mode from the Settings app under Personalization.

#### Scenario: Success case
- **WHEN** user resizes the window below 768px or uses a touch device
- **THEN** the system automatically switches to Mobile Mode and maximizes all open windows.

## MODIFIED Requirements
### Requirement: Window Dragging
Window dragging SHOULD be disabled or simplified in mobile mode since windows are full-screen.
