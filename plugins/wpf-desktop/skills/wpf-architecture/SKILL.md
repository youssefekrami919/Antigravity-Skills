---
name: wpf-architecture
description: >-
  Modern .NET WPF architecture and C# coding patterns: MVVM with
  CommunityToolkit.Mvvm source generators, Generic Host and Dependency Injection,
  async commands, UI-thread dispatching, ViewModel-first navigation, messaging,
  validation, and unit testing. Use when writing or refactoring WPF C# code,
  ViewModels, Services, App startup, or MVVM bindings.
---

# Modern WPF Architecture (.NET 8+)

Build maintainable, testable WPF applications using modern .NET patterns,
`CommunityToolkit.Mvvm` source generators, and Microsoft Generic Host DI.

## Core Principles

1. **ViewModels know nothing about the UI framework** — Never reference
   `Window`, `MessageBox`, `Dispatcher`, or `Visibility` inside a ViewModel. Keep
   ViewModels plain C# classes so they can be unit-tested without a UI thread.
2. **Source generators over hand-written `INotifyPropertyChanged`** — Use
   `CommunityToolkit.Mvvm` (8.4+) compile-time generators (`[ObservableProperty]`,
   `[RelayCommand]`, `ObservableValidator`).
3. **Partial properties over fields (C# 14 / Toolkit 8.4+)** — Prefer
   `[ObservableProperty]` on `partial` properties when supported by the project's
   C#/SDK version; otherwise use `[ObservableProperty]` on private fields.
4. **Async commands, never `async void`** — `[RelayCommand]` on a `Task`-returning
   method generates an `IAsyncRelayCommand` that disables itself while running,
   surfaces exceptions, and supports cancellation.
5. **Generic Host as the composition root** — Configure DI, logging,
   configuration, and `IHttpClientFactory` in `App.xaml.cs`. Resolve Windows and
   ViewModels from the container rather than `new`-ing them in code-behind.

## Patterns

### 1. ViewModel with Generated Properties & Commands

```csharp
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

public sealed partial class OrdersViewModel(IOrderService orders, TimeProvider clock) : ObservableObject
{
    [ObservableProperty]
    [NotifyCanExecuteChangedFor(nameof(SaveCommand))]
    public partial string? CustomerName { get; set; }

    [ObservableProperty]
    public partial OrderRow? SelectedOrder { get; set; }

    public ObservableCollection<OrderRow> Orders { get; } = [];

    [RelayCommand(IncludeCancelCommand = true)]
    private async Task LoadAsync(CancellationToken ct)
    {
        Orders.Clear();
        await foreach (var order in orders.StreamAsync(ct))
            Orders.Add(order);
    }

    [RelayCommand(CanExecute = nameof(CanSave))]
    private Task SaveAsync(CancellationToken ct) =>
        orders.CreateAsync(CustomerName!, clock.GetUtcNow(), ct);

    private bool CanSave() => !string.IsNullOrWhiteSpace(CustomerName);

    partial void OnSelectedOrderChanged(OrderRow? value) =>
        CustomerName = value?.Customer;
}
```

Bind busy indicators directly to `LoadCommand.IsRunning` instead of maintaining a
redundant `IsBusy` boolean.

### 2. Generic Host Startup in `App.xaml.cs`

Remove `StartupUri` from `App.xaml` and own the lifecycle in `App.xaml.cs`:

```csharp
public sealed partial class App : Application
{
    private readonly IHost _host = CreateHost();

    private static IHost CreateHost()
    {
        var builder = Host.CreateApplicationBuilder(new HostApplicationBuilderSettings
        {
            ContentRootPath = AppContext.BaseDirectory
        });

        builder.Services.AddSingleton(TimeProvider.System);
        builder.Services.AddSingleton<IMessenger>(WeakReferenceMessenger.Default);
        builder.Services.AddTransient<OrdersViewModel>();
        builder.Services.AddSingleton<MainWindow>();

        return builder.Build();
    }

    protected override void OnStartup(StartupEventArgs e)
    {
        _host.Start();
        _host.Services.GetRequiredService<MainWindow>().Show();
        base.OnStartup(e);
    }

    protected override void OnExit(ExitEventArgs e)
    {
        _host.StopAsync(TimeSpan.FromSeconds(5)).GetAwaiter().GetResult();
        _host.Dispose();
        base.OnExit(e);
    }
}
```

Keep Window code-behind minimal: inject the ViewModel, call `InitializeComponent()`,
and assign `DataContext = viewModel`.

### 3. UI-Thread Dispatching

`await` started on the UI thread resumes on the UI thread automatically. Use
explicit dispatching only for background callbacks (timers, `FileSystemWatcher`,
sockets):

- Use `Progress<T>` constructed on the UI thread for progress reporting.
- Wrap `Application.Current.Dispatcher.InvokeAsync` behind an `IUiDispatcher`
  interface so ViewModels stay testable.
- Use `Task.Run` only for CPU-bound work — never wrap already-async I/O in
  `Task.Run`.

### 4. ViewModel-First Navigation & Messaging

- **Navigation**: Maintain a `Navigator` service with a `[ObservableProperty]`
  `Current` ViewModel and `NavigateTo<TViewModel>()` (constraining
  `IServiceProvider` to `Navigator` so it never leaks as a service locator). Map
  ViewModels to Views in `App.xaml` via `<DataTemplate DataType="{x:Type vm:...}">`.
- **Messaging**: Use `WeakReferenceMessenger` with immutable `record` messages so
  closed views/ViewModels can be garbage-collected without explicit unregistering.

### 5. Validation & Testing

- Inherit `ObservableValidator` for forms (`[NotifyDataErrorInfo]`, `[Required]`,
  `[MaxLength]`, `ValidateAllProperties()`); WPF renders `INotifyDataErrorInfo`
  natively.
- Test ViewModels directly as plain C# objects using hand-written fake services
  and `FakeTimeProvider` — no UI thread or window instantiation required.

## Anti-Patterns to Avoid

- **Never** use `async void` for commands or event handlers (except framework
  lifecycle overrides), or `.Result` / `.Wait()` on the UI thread (deadlocks).
- **Never** put business logic, HTTP calls, or database queries in `.xaml.cs`
  code-behind.
- **Never** pass `IServiceProvider` into ViewModels as a service locator.
- **Never** couple sibling ViewModels directly; use `IMessenger` or shared state
  services.
