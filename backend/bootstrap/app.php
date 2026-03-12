<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . "/../routes/web.php",
        api: __DIR__ . "/../routes/api.php",
        commands: __DIR__ . "/../routes/console.php",
        health: "/up",
        apiPrefix: "api",
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Trust all proxies (useful when behind a reverse proxy / Nginx)
        $middleware->trustProxies(at: "*");

        // Global middleware stack
        $middleware->append([\Illuminate\Http\Middleware\HandleCors::class]);

        // Sanctum stateful middleware group (for SPA cookie-based auth)
        $middleware->statefulApi();

        // Alias commonly used middleware
        $middleware->alias([
            "auth" => \Illuminate\Auth\Middleware\Authenticate::class,
            "auth.basic" =>
                \Illuminate\Auth\Middleware\AuthenticateWithBasicAuth::class,
            "auth.session" =>
                \Illuminate\Auth\Middleware\AuthenticateSession::class,
            "cache.headers" =>
                \Illuminate\Http\Middleware\SetCacheHeaders::class,
            "can" => \Illuminate\Auth\Middleware\Authorize::class,
            "guest" =>
                \Illuminate\Auth\Middleware\RedirectIfAuthenticated::class,
            "password.confirm" =>
                \Illuminate\Auth\Middleware\RequirePassword::class,
            "precognitive" =>
                \Illuminate\Foundation\Http\Middleware\HandlePrecognitiveRequests::class,
            "signed" => \App\Http\Middleware\ValidateSignature::class,
            "throttle" =>
                \Illuminate\Routing\Middleware\ThrottleRequests::class,
            "verified" =>
                \Illuminate\Auth\Middleware\EnsureEmailIsVerified::class,
        ]);

        // Apply throttle to API routes
        $middleware->throttleApi("60,1");
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Return JSON errors for API requests
        $exceptions->render(function (
            NotFoundHttpException $e,
            Request $request,
        ) {
            if ($request->is("api/*")) {
                return response()->json(
                    [
                        "success" => false,
                        "message" => "The requested resource was not found.",
                    ],
                    404,
                );
            }
        });

        $exceptions->render(function (
            \Illuminate\Auth\AuthenticationException $e,
            Request $request,
        ) {
            if ($request->is("api/*")) {
                return response()->json(
                    [
                        "success" => false,
                        "message" =>
                            "Unauthenticated. Please log in to access this resource.",
                    ],
                    401,
                );
            }
        });

        $exceptions->render(function (
            \Illuminate\Auth\Access\AuthorizationException $e,
            Request $request,
        ) {
            if ($request->is("api/*")) {
                return response()->json(
                    [
                        "success" => false,
                        "message" =>
                            "You are not authorized to perform this action.",
                    ],
                    403,
                );
            }
        });

        $exceptions->render(function (
            \Illuminate\Validation\ValidationException $e,
            Request $request,
        ) {
            if ($request->is("api/*")) {
                return response()->json(
                    [
                        "success" => false,
                        "message" => "The given data was invalid.",
                        "errors" => $e->errors(),
                    ],
                    422,
                );
            }
        });

        $exceptions->render(function (
            \Symfony\Component\HttpKernel\Exception\MethodNotAllowedHttpException $e,
            Request $request,
        ) {
            if ($request->is("api/*")) {
                return response()->json(
                    [
                        "success" => false,
                        "message" =>
                            "HTTP method not allowed for this endpoint.",
                    ],
                    405,
                );
            }
        });

        $exceptions->render(function (\Throwable $e, Request $request) {
            if ($request->is("api/*") && !config("app.debug")) {
                return response()->json(
                    [
                        "success" => false,
                        "message" =>
                            "An unexpected server error occurred. Please try again later.",
                    ],
                    500,
                );
            }
        });
    })
    ->create();
