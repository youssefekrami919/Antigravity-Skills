---
name: wpf-fluent-ui
description: >-
  Implement Windows 11-native Fluent Design in WPF using .NET 9+ built-in
  Fluent theming (ThemeMode) and/or WPF UI (lepoco/wpfui) for FluentWindow,
  Mica/Acrylic backdrops, TitleBar, NavigationView, InfoBar, ToggleSwitch, and
  ContentDialog. Use when building or upgrading a WPF app to a modern Windows 11
  Fluent look.
---

# WPF Fluent UI (Windows 11)

Build WPF applications that look and behave like first-class Windows 11 apps
using native .NET 9+ Fluent theming and/or **WPF UI (`lepoco/wpfui`)**.

## 1. Choose the Right Foundation

- **Native .NET 9+ Fluent Theme Only** (`ThemeMode="System"` in `App.xaml`):
  - Best for lightweight utility apps using standard WPF controls (`Button`,
    `TextBox`, `CheckBox`, `ComboBox`, `Slider`, `DatePicker`, `GroupBox`,
    `RichTextBox`, etc.) with zero extra NuGet dependencies.
- **Native Fluent + WPF UI (`WPF-UI` NuGet, `lepoco/wpfui` 4.x)**:
  - Best for full Windows 11 desktop apps needing controls WPF does not natively
    ship: `ui:FluentWindow` (Mica/Acrylic backdrop + `ui:TitleBar`),
    `ui:NavigationView`, `ui:ToggleSwitch`, `ui:InfoBar`, `ui:ProgressRing`,
    `ContentDialog`, and `Snackbar`.
  - XAML namespace: `xmlns:ui="http://schemas.lepo.co/wpfui/2022/xaml"`.

```xml
<!-- Minimal native .NET 9+ Fluent app -->
<Application ... ThemeMode="System">

<!-- Full Windows 11 app with WPF UI -->
<ui:FluentWindow ...
    WindowBackdropType="Mica"
    ExtendsContentIntoTitleBar="True">
```

## 2. Know the WPF Fluent Gaps

- **Control gap**: Controls such as `NavigationView`, `ToggleSwitch`,
  `SplitButton`, `ProgressRing`, `InfoBar`, and `StackPanel.Spacing` belong to
  WinUI / Windows App SDK, not standard WPF. Do not wait for native WPF to add
  them — use `WPF-UI` (or custom `ControlTemplate`s) when needed.
- **TextBox placeholder**: Standard WPF `TextBox` lacks `PlaceholderText`; use
  `ui:TextBox` (`PlaceholderText="..."`) when using `WPF-UI`, or an attached
  property + `Adorner` in pure WPF.

## 3. Fluent Quality Checklist

- Window uses `ui:FluentWindow` with `Mica` or `Acrylic` backdrop and a clean
  `ui:TitleBar` (or `ThemeMode="System"` for minimal native apps).
- All colors reference theme brush keys via `{DynamicResource ...}` so Light,
  Dark, and High Contrast modes switch cleanly without broken contrast.
- Navigation uses `ui:NavigationView` bound cleanly to ViewModels/pages, with
  no business logic in code-behind.
- Keyboard navigation (`TabIndex`, focus visuals) and `AutomationProperties.Name`
  are set on icon-only buttons and custom controls.
- Long-running async operations show `ui:ProgressRing` or skeleton placeholders
  without blocking the UI thread.
