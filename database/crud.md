# Models & CRUD

Application models live in `app/Models/` and extend `Sphp\Core\Models`. Every CRUD method can be called **statically** (`Users::findByID(1)`) or on an instance (`(new Users())->performFindByID(1)`).

## Defining a Model

Scaffold a model with `php do model Posts`:

```php
<?php

namespace App\Models;

use Sphp\Core\Models;

class Posts extends Models
{
    protected $table = 'posts';

    protected $fillables = [
        'user_id',
        'title',
        'body',
        'status',
    ];
}
```

- **`$table`**: Database table name.
- **`$fillables`**: Mass-assignment allowlist. `create()` and `update()` automatically intersect incoming arrays with `$fillables` so unexpected fields (like `csrf_token` or `role`) are never written.

## Creating Records

```php
Posts::create([
    'user_id' => 1,
    'title' => 'Hello S-PHP 3',
    'body' => 'Zero-bloat PHP framework.',
    'status' => 'published',
]);
```

Throws an exception if none of the provided keys are listed in `$fillables`.

## Reading Records

### `findByID($id)` & `findOne(array $where)`

```php
$post = Posts::findByID(1); // array|null

$user = Users::findOne(['email' => 'alice@example.com']); // array|null
```

### `select(array $columns, array $where = [], string $orderBy = '', int $limit = 0, int $offset = 0)`

```php
// Select all posts (specific columns)
$all = Posts::select(['id', 'title', 'created_at']);

// Equality WHERE + ordering + limit/offset
$recent = Posts::select(
    columns: ['id', 'title'],
    where: ['status' => 'published'],
    orderBy: 'id DESC',
    limit: 10,
    offset: 0
);
```

### Safe `WHERE` Operators

`$where` accepts both associative equality pairs (`['col' => $val]`, where `null` generates `IS NULL`) and explicit operator tuples (`['col', 'OP', $val]`):

```php
$results = Users::select(
    ['id', 'name', 'email'],
    [
        ['role', '=', 'admin'],
        ['verified', '=', 1],
        ['email', 'LIKE', '%@example.com'],
        ['id', 'IN', [1, 2, 3]],
        ['deleted_at', 'IS NULL'],
    ]
);
```

Supported operators (validated against an allowlist; values are always bound as PDO parameters):

`=`, `!=`, `<>`, `<`, `<=`, `>`, `>=`, `LIKE`, `NOT LIKE`, `IN`, `NOT IN`, `IS NULL`, `IS NOT NULL`

## Counting & Pagination

### `count(array $where = []): int`

```php
$verifiedCount = Users::count([['verified', '=', 1]]);
```

### `paginate(int $page = 1, int $perPage = 15, array $where = [], string $orderBy = 'id DESC', array $columns = ['*']): array`

```php
$result = Posts::paginate(
    page: (int) Request::query('page', 1),
    perPage: 15,
    where: ['status' => 'published'],
    orderBy: 'id DESC',
    columns: ['id', 'title', 'created_at']
);
```

Returns:

```php
[
    'data' => [/* rows for current page */],
    'total' => 42,
    'per_page' => 15,
    'current_page' => 1,
    'last_page' => 3,
]
```

## Updating & Deleting Records

```php
// Update record where id = 1 (filtered by $fillables)
Posts::update([
    'title' => 'Updated Title',
], 1);

// Delete record where id = 1
Posts::delete(1);
```

## Custom Model Helpers

Follow the pattern in `app/Models/Users.php` to encapsulate model-specific logic such as password hashing:

```php
<?php

namespace App\Models;

use Sphp\Core\Models;
use Utopia\Auth\Hashes\Bcrypt;

class Users extends Models
{
    protected $table = 'users';
    protected $fillables = ['email', 'name', 'password', 'verified', 'role'];

    public static function findByEmail(string $email): ?array
    {
        return static::findOne(['email' => $email]);
    }

    public static function save(array $data)
    {
        $hasher = new Bcrypt();
        $data['password'] = $hasher->hash($data['password']);
        return static::create($data);
    }
}
```
