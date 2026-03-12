<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SettingsRequest;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    // ---------------------------------------------------------------------------
    // GET /api/admin/settings
    // ---------------------------------------------------------------------------

    public function index(Request $request): JsonResponse
    {
        $group = $request->get("group");

        if ($group) {
            $grouped = Setting::allGrouped();

            if (!isset($grouped[$group])) {
                return response()->json(
                    [
                        "success" => false,
                        "message" => "Settings group \"{$group}\" not found.",
                    ],
                    404,
                );
            }

            return response()->json([
                "success" => true,
                "data" => $grouped[$group],
                "group" => $group,
            ]);
        }

        return response()->json([
            "success" => true,
            "data" => Setting::allGrouped(),
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/admin/settings/flat
    // ---------------------------------------------------------------------------

    public function flat(): JsonResponse
    {
        return response()->json([
            "success" => true,
            "data" => Setting::allAsArray(),
        ]);
    }

    // ---------------------------------------------------------------------------
    // PUT/PATCH /api/admin/settings
    // ---------------------------------------------------------------------------

    public function update(SettingsRequest $request): JsonResponse
    {
        $validated = $request->validated();

        foreach ($validated as $key => $value) {
            if ($value === null) {
                // Allow nulls — store as empty string
                Setting::set($key, "");
            } else {
                Setting::set($key, $value);
            }
        }

        // Bust all caches
        Setting::clearCache();

        return response()->json([
            "success" => true,
            "message" => "Settings updated successfully.",
            "data" => Setting::allGrouped(),
        ]);
    }

    // ---------------------------------------------------------------------------
    // PUT /api/admin/settings/{key}  (single key update)
    // ---------------------------------------------------------------------------

    public function updateSingle(Request $request, string $key): JsonResponse
    {
        // Ensure the key is a known setting
        if (!array_key_exists($key, Setting::DEFAULTS)) {
            return response()->json(
                [
                    "success" => false,
                    "message" => "Unknown setting key: \"{$key}\".",
                ],
                422,
            );
        }

        $request->validate([
            "value" => ["present"],
        ]);

        Setting::set($key, $request->input("value") ?? "");
        Setting::clearCache();

        return response()->json([
            "success" => true,
            "message" => "Setting \"{$key}\" updated successfully.",
            "data" => [
                "key" => $key,
                "value" => Setting::get($key),
            ],
        ]);
    }

    // ---------------------------------------------------------------------------
    // POST /api/admin/settings/reset
    // ---------------------------------------------------------------------------

    public function reset(Request $request): JsonResponse
    {
        $request->validate([
            "keys" => ["nullable", "array"],
            "keys.*" => ["string"],
        ]);

        $keys = $request->input("keys");

        if ($keys) {
            // Reset specific keys
            foreach ($keys as $key) {
                if (array_key_exists($key, Setting::DEFAULTS)) {
                    Setting::set($key, Setting::DEFAULTS[$key]["value"]);
                }
            }

            $message = count($keys) . " setting(s) reset to defaults.";
        } else {
            // Reset ALL settings to their defaults
            foreach (Setting::DEFAULTS as $key => $meta) {
                Setting::set($key, $meta["value"]);
            }

            $message = "All settings reset to defaults.";
        }

        Setting::clearCache();

        return response()->json([
            "success" => true,
            "message" => $message,
            "data" => Setting::allGrouped(),
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/admin/settings/groups
    // ---------------------------------------------------------------------------

    public function groups(): JsonResponse
    {
        $grouped = Setting::allGrouped();
        $groupNames = array_keys($grouped);

        $result = array_map(function (string $group) use ($grouped) {
            return [
                "key" => $group,
                "label" => ucfirst($group),
                "count" => count($grouped[$group]),
            ];
        }, $groupNames);

        return response()->json([
            "success" => true,
            "data" => array_values($result),
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/public/settings   (public-facing endpoint — limited keys only)
    // ---------------------------------------------------------------------------

    public function publicSettings(): JsonResponse
    {
        $publicKeys = [
            "meta_title",
            "meta_description",
            "meta_keywords",
            "og_image",
            "google_analytics_id",
            "google_tag_manager",
            "color_theme",
            "dark_mode_default",
            "site_name",
            "site_tagline",
            "copyright_text",
        ];

        $all = Setting::allAsArray();
        $result = [];

        foreach ($publicKeys as $key) {
            $result[$key] =
                $all[$key] ?? (Setting::DEFAULTS[$key]["value"] ?? null);
        }

        return response()->json([
            "success" => true,
            "data" => $result,
        ]);
    }
}
