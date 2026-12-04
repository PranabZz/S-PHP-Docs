# Views & UI Components

S-PHP 3 renders PHP templates from `app/views/` using `Sphp\Core\View`, adding `@layout()` and `@component()` directives alongside a lightweight set of reusable light/dark UI components.

## Rendering Views

Call `View::render()` from a controller and pass an associative array of variables to extract into the view:

```php
use Sphp\Core\View;

View::render('dashboard.php', [
    'user' => $user,
    'section' => 'overview',
]);
```

If the requested view file does not exist, `View::render()` automatically falls back to `app/views/404.html`.

## Layouts (`@layout`)

Layouts live in `app/views/layout/` (the default layout is `app/views/layout/main.php`). Include a layout at the top of a view and optionally pass variables such as `title`:

```php
@layout('main', ['title' => 'Dashboard'])

<body class="bg-surface-light dark:bg-surface-dark text-neutral-900 dark:text-neutral-100">
    <main class="max-w-4xl mx-auto p-6">
        <h1>Welcome, <?= htmlspecialchars($user['name']) ?></h1>
    </main>

    @component('toaster')
</body>
</html>
```

`app/views/layout/main.php` automatically loads:
- Favicon (`public/img/logo.png`)
- `public/css/output.css` and `public/css/theme.css` (brand & surface tokens)
- Tailwind CSS configuration (`darkMode: 'class'`, `brand-*` violet palette, `surface-light` / `surface-dark`)
- `public/js/toaster.js`
- Global click delegates for `[data-theme-toggle]` (persisted to `localStorage.theme`) and `[data-toggle-password]` (password visibility toggle)

## Reusable Components (`@component` & `component()`)

Components live in `app/views/components/<name>.php`. Render them inside views using the `@component()` directive or from PHP blocks using the `component()` helper:

```php
@component('button', ['label' => 'Save Changes', 'type' => 'submit', 'variant' => 'primary'])

<?= component('badge', ['label' => 'SQLITE', 'variant' => 'brand']) ?>
```

### Built-in Components

#### `button` (`app/views/components/button.php`)

Renders a `<button>` or an `<a>` tag (when `href` is provided).

| Prop | Default | Options |
| --- | --- | --- |
| `label` | `'Button'` | Button text (HTML-escaped). |
| `variant` | `'primary'` | `primary`, `dark`, `secondary`, `ghost`, `danger` |
| `size` | `'md'` | `sm`, `md`, `lg` |
| `type` | `'button'` | `button`, `submit` (ignored when `href` is set) |
| `href` | `null` | Renders an `<a>` link when set. |
| `full` | `false` | Adds `w-full`. |
| `pill` | `false` | Uses `rounded-full` instead of `rounded-xl`. |
| `arrow` | `false` | Appends `→` after the label. |
| `id`, `class` | `''` | Optional element `id` and extra utility classes. |

#### `input` (`app/views/components/input.php`)

Styled input with optional label, leading icon, and automatic show/hide eye toggle when `type === 'password'`.

| Prop | Default | Options |
| --- | --- | --- |
| `name` | `''` | Input `name` (also default `id`). |
| `type` | `'text'` | `text`, `email`, `password`, etc. |
| `label` | `null` | Optional `<label>` text. |
| `placeholder` | `''` | Input placeholder. |
| `icon` | `null` | `mail`, `lock`, `user`, or `null`. |
| `value` | `''` | Initial value. |
| `required` | `false` | Adds the HTML `required` attribute. |
| `autocomplete`, `id` | `''` | Standard HTML attributes. |

```php
@component('input', [
    'name' => 'email',
    'label' => 'Email address',
    'type' => 'email',
    'icon' => 'mail',
    'placeholder' => 'you@example.com',
    'required' => true,
])
```

#### `badge` (`app/views/components/badge.php`)

Monospace label badge (`props`: `label`, `variant`: `brand | neutral | success | danger`, `class`).

```php
@component('badge', ['label' => 'SQLITE', 'variant' => 'brand'])
```

#### `theme-toggle` (`app/views/components/theme-toggle.php`)

Sun/moon toggle button wired automatically to `localStorage.theme` and the `dark` class on `<html>`:

```php
@component('theme-toggle')
```

#### `toaster` (`app/views/components/toaster.php`)

Bottom-right toast notification system that automatically pops flash messages stored by `redirect()`:

```php
// In your controller:
return redirect('/settings', ['success' => 'Profile updated successfully.']);
return redirect('/login', ['error' => 'Invalid credentials.']);
return redirect('/dashboard', ['warning' => 'Verify your email soon.']);
return redirect('/dashboard', ['info' => 'You are already logged in.']);
```

Include `@component('toaster')` once in your view, or pass an explicit toast:

```php
@component('toaster')
@component('toaster', ['message' => 'Saved!', 'type' => 'success', 'duration' => 3000])
```

From JavaScript anywhere on the page, call `window.toast` directly (max 5 visible toasts, pauses auto-dismiss on hover):

```js
toast.success('Copied to clipboard')
toast.error('Request failed')
toast.warning('Unsaved changes')
toast.info('Background job queued')
```

## Design Tokens (`public/css/theme.css`)

S-PHP 3 defines light and dark CSS variables in `public/css/theme.css` (`--sphp-bg`, `--sphp-surface`, `--sphp-surface-input`, `--sphp-border`, `--sphp-text`, `--sphp-muted`, `--sphp-brand-50` through `--sphp-brand-950`, plus `.sphp-auth-card` and `.sphp-dot-surface`).

::: tip UI Guidelines
Keep interfaces clean and uncluttered—avoid decorative or fake status pills (such as `● active` or `● live`).
:::
