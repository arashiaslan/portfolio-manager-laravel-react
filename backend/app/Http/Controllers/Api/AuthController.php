<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\UserResource;
use App\Models\Profile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    // ---------------------------------------------------------------------------
    // POST /api/auth/login
    // ---------------------------------------------------------------------------

    public function login(LoginRequest $request): JsonResponse
    {
        $user = \App\Models\User::where("email", $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                "email" => ["The provided credentials are incorrect."],
            ]);
        }

        // Revoke all previous tokens for a clean session
        $user->tokens()->delete();

        $token = $user->createToken("auth_token")->plainTextToken;

        // Ensure the user has a profile record
        Profile::firstOrCreate(
            ["user_id" => $user->id],
            ["full_name" => $user->name, "email" => $user->email],
        );

        return response()->json([
            "success" => true,
            "message" => "Login successful.",
            "data" => [
                "user" => new UserResource($user),
                "token" => $token,
            ],
        ]);
    }

    // ---------------------------------------------------------------------------
    // POST /api/auth/logout
    // ---------------------------------------------------------------------------

    public function logout(Request $request): JsonResponse
    {
        // Revoke only the token that was used for this request
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            "success" => true,
            "message" => "Logged out successfully.",
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/auth/me
    // ---------------------------------------------------------------------------

    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load("profile");

        return response()->json([
            "success" => true,
            "data" => [
                "user" => new UserResource($user),
                "profile" => $user->profile
                    ? new \App\Http\Resources\ProfileResource($user->profile)
                    : null,
            ],
        ]);
    }

    // ---------------------------------------------------------------------------
    // PUT /api/auth/password
    // ---------------------------------------------------------------------------

    public function changePassword(Request $request): JsonResponse
    {
        $request->validate([
            "current_password" => ["required", "string"],
            "password" => ["required", "string", "min:8", "confirmed"],
        ]);

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password)) {
            throw ValidationException::withMessages([
                "current_password" => ["Current password is incorrect."],
            ]);
        }

        $user->update([
            "password" => Hash::make($request->password),
        ]);

        // Revoke all tokens and issue a fresh one so the client stays logged in
        $user->tokens()->delete();
        $token = $user->createToken("auth_token")->plainTextToken;

        return response()->json([
            "success" => true,
            "message" => "Password updated successfully.",
            "data" => [
                "token" => $token,
            ],
        ]);
    }
}
