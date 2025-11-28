<?php

namespace App\Http\Middleware;

use Illuminate\Auth\Middleware\Authenticate as Middleware;

class Authenticate extends Middleware
{
    /**
     * Redirect pengguna jika tidak terautentikasi.
     */
    protected function redirectTo($request): ?string
    {
        // Untuk API, kirimkan JSON 401, bukan redirect.
        if ($request->expectsJson()) {
            abort(response()->json(['message' => 'Unauthenticated.'], 401));
        }

        return route('login'); // fallback untuk web route
    }
}
