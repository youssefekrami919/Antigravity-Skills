---
name: wpf-ui-core
description: >-
  Design, build, or restyle clean WPF XAML user interfaces with desktop UX
  discipline: design tokens, 4px spacing rhythm, 3-size typography hierarchy,
  5-state interactive controls, Segoe Fluent icons, DPI safety, and zero
  visual clutter. Use whenever creating, styling, or auditing WPF XAML views
  regardless of UI library.
---

# WPF UI Core & Desktop UX Craft

Build WPF desktop interfaces that feel intentional, crisp, and native — never
generic grey-box Win32 chrome or cluttered card soup. Combine disciplined
desktop UX principles with strict XAML token hygiene.

## 1. Desktop UX & Layout Discipline

- **Open directly into the workspace**: Desktop apps, tools, dashboards, and
  settings screens should open straight into usable content, navigation, or the
  primary workspace — never hide controls behind a marketing hero banner.
- **One screen, one clear purpose**: Pick a clear layout archetype (navigation
  shell, master/list + detail, focused form, dashboard, or settings) and let
  the primary action or content dominate.
- **Zero decorative UI clutter**:
  - Start sections directly with their heading — avoid `ALL CAPS` eyebrow
    kickers or decorative non-interactive pills, chips, and category tags.
  - Avoid nested card-in-card borders; use surface layering, whitespace, and
    `1px` dividers to group related content.
  - Never prefix headings with decorative `01`/`02` numbering or fake telemetry
    badges (`"LIVE"`).
  - Keep **at most one primary accent CTA** per section or dialog; use
    segmented toggles, tabs, radios, or `ComboBox` for mode/filter choices.
- **Clear, direct UI copy**: Use sentence case for labels, headers, and buttons.
  Write concise action-oriented labels rather than filler text.

## 2. Token System & Color Discipline

- **Single source of truth**: Define colors, brushes, typography, spacing, and
  corner radii in `ResourceDictionary` files (e.g., `Tokens.xaml`,
  `Tokens.Dark.xaml`, `Styles.xaml`) merged in `App.xaml`.
- **Zero hardcoded values in page XAML**: Never write raw hex colors
  (`#FF...`), `Foreground="Black"`, `Margin="5"`, or magic `FontSize="13"`
  numbers directly in Views — always reference `{DynamicResource ...}` so
  light, dark, and high-contrast themes work seamlessly.
- **Respect existing design systems**: In an existing WPF project, inspect and
  extend its existing `ResourceDictionary` tokens rather than replacing them.
- **One accent + WCAG AA contrast**: Reserve the accent brush strictly for
  primary actions, active selection, and keyboard focus. Reserve green/amber/red
  for genuine semantic states. Ensure text meets WCAG AA (`4.5:1`) contrast.

## 3. Typography & 4px Spacing Rhythm

- **Typography**:
  - Use at most **2 font families**: `Segoe UI Variable Display` (headings) and
    `Segoe UI Variable Text` (body/UI), with `Segoe UI` fallback for older
    Windows 10 machines.
  - Use **at most 3 body/section font sizes per screen** (e.g., Caption `12`,
    Body `14`, Section/Subtitle `18–20`, plus one Window/Page Title `28`),
    differentiating hierarchy via weight (`400` Regular / `600` SemiBold) and
    muted vs. primary text brushes. Never go below `12px` for readable text.
  - Use `Typography.NumeralAlignment="Tabular"` (`tabular-nums`) for aligned
    columns of numbers, prices, and counters.
- **4px spacing rhythm**:
  - Use spacing values strictly from `4 / 8 / 12 / 16 / 24 / 32 / 48`.
  - Keep page padding `24` (`32` on wide windows), section gaps `>= 24`, and
    form field gaps `24` (or `16` in compact views).

## 4. Controls, Icons, States & DPI

- **Five states on every interactive control**: Ensure `Button`, `TextBox`,
  `ComboBox`, list items, and custom controls visibly style **Default, Hover,
  Pressed, Focused, and Disabled** (+ Selected where applicable). Never ship a
  clickable element with no hover or keyboard focus visual.
- **Icons are glyphs, never emoji**: Use `Segoe Fluent Icons` (with
  `Segoe MDL2 Assets` fallback) at `16px` or `20px` via `FontIcon` or
  `TextBlock` — never emoji, ASCII arrows, or `✕`/`⚙` text characters.
- **Designed data states**: Explicitly build **Empty, Loading, and Error**
  views; never leave a blank pane or silent failure. Prefer inline validation
  (`INotifyDataErrorInfo`) and styled confirmation dialogs over `MessageBox.Show`.
- **DPI & Motion hygiene**:
  - Avoid fixed `Width`/`Height` on text containers so nothing clips at `125%`
    or `150%` Windows DPI scaling. Style `DataGrid` explicitly (`RowHeight >= 32`)
    instead of using unstyled auto-generated columns.
  - Keep transitions brisk (`100–250ms`, ease-out), avoid idle looping
    animations, and respect system animation preferences.
