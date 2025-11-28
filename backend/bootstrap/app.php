<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        // fallback: resources/views/errors/404.blade.php
    )
    ->withMiddleware(function (Middleware $middleware) {
        /**
         * Middleware Configuration
         * Laravel 12 minimal app – tidak lagi memakai app/Http/Kernel.php
         */

        // Enable Sanctum stateful support
        $middleware->statefulApi();

        // ==== GROUP API (untuk semua endpoint /api/*) ====
        $middleware->group('api', [
            \Illuminate\Http\Middleware\HandleCors::class, // izinkan akses dari frontend React
            EnsureFrontendRequestsAreStateful::class,      // Sanctum middleware
            \Illuminate\Routing\Middleware\SubstituteBindings::class, // route binding
        ]);

        // ==== ALIAS MIDDLEWARE ====
        // alias wajib agar auth:sanctum dan guest berfungsi
        $middleware->alias([
            'auth' => \App\Http\Middleware\Authenticate::class,
            'guest' => \App\Http\Middleware\RedirectIfAuthenticated::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->render(function (\Throwable $e, Request $request) {
            if ($request->is('api/*')) {
                $status = 500;

                if ($e instanceof \Symfony\Component\HttpKernel\Exception\HttpExceptionInterface) {
                    $status = $e->getStatusCode();
                }

                return response()->json([
                    'message' => $e->getMessage(),
                    'type' => class_basename($e),
                ], $status);
            }
        });
    })
    ->create();
