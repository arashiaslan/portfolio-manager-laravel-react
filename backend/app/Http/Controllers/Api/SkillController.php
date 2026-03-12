<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SkillRequest;
use App\Http\Resources\SkillResource;
use App\Models\Skill;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SkillController extends Controller
{
    // ---------------------------------------------------------------------------
    // GET /api/admin/skills
    // ---------------------------------------------------------------------------

    public function index(Request $request): JsonResponse
    {
        $query = Skill::query();

        // Search
        if ($search = $request->get("search")) {
            $query->where("name", "like", "%{$search}%");
        }

        // Filter by category
        if ($category = $request->get("category")) {
            $query->where("category", $category);
        }

        // Filter by level
        if ($level = $request->get("level")) {
            $query->where("level", $level);
        }

        // Filter by visibility
        if ($request->has("is_visible") && $request->get("is_visible") !== "") {
            $query->where(
                "is_visible",
                filter_var(
                    $request->get("is_visible"),
                    FILTER_VALIDATE_BOOLEAN,
                ),
            );
        }

        // Sort
        $sortBy = $request->get("sort_by", "sort_order");
        $sortDir = $request->get("sort_dir", "asc");

        $allowedSorts = [
            "sort_order",
            "name",
            "category",
            "proficiency",
            "level",
            "created_at",
        ];
        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir === "desc" ? "desc" : "asc");
        }

        // Return all or paginated
        if ($request->boolean("all")) {
            $skills = $query->get();

            return response()->json([
                "success" => true,
                "data" => SkillResource::collection($skills),
            ]);
        }

        $perPage = min((int) $request->get("per_page", 20), 100);
        $skills = $query->paginate($perPage);

        return response()->json([
            "success" => true,
            "data" => SkillResource::collection($skills->items()),
            "meta" => [
                "current_page" => $skills->currentPage(),
                "last_page" => $skills->lastPage(),
                "per_page" => $skills->perPage(),
                "total" => $skills->total(),
                "from" => $skills->firstItem(),
                "to" => $skills->lastItem(),
            ],
        ]);
    }

    // ---------------------------------------------------------------------------
    // POST /api/admin/skills
    // ---------------------------------------------------------------------------

    public function store(SkillRequest $request): JsonResponse
    {
        $data = $request->except(["icon_file"]);

        // Handle icon file upload
        if ($request->hasFile("icon_file")) {
            $path = $request
                ->file("icon_file")
                ->store("skills/icons", "public");
            $data["icon_url"] = $path;
            $data["icon_type"] = "upload";
        }

        $skill = Skill::create($data);

        return response()->json(
            [
                "success" => true,
                "message" => "Skill created successfully.",
                "data" => new SkillResource($skill),
            ],
            201,
        );
    }

    // ---------------------------------------------------------------------------
    // GET /api/admin/skills/{skill}
    // ---------------------------------------------------------------------------

    public function show(Skill $skill): JsonResponse
    {
        return response()->json([
            "success" => true,
            "data" => new SkillResource($skill),
        ]);
    }

    // ---------------------------------------------------------------------------
    // PUT/PATCH /api/admin/skills/{skill}
    // ---------------------------------------------------------------------------

    public function update(SkillRequest $request, Skill $skill): JsonResponse
    {
        $data = $request->except(["icon_file"]);

        // Handle icon file upload
        if ($request->hasFile("icon_file")) {
            // Delete old icon if it was an uploaded file
            if ($skill->icon_type === "upload" && $skill->icon_url) {
                Storage::disk("public")->delete($skill->icon_url);
            }

            $path = $request
                ->file("icon_file")
                ->store("skills/icons", "public");
            $data["icon_url"] = $path;
            $data["icon_type"] = "upload";
        }

        // Handle explicit removal of icon
        if ($request->boolean("remove_icon")) {
            if ($skill->icon_type === "upload" && $skill->icon_url) {
                Storage::disk("public")->delete($skill->icon_url);
            }
            $data["icon_url"] = null;
            $data["icon_type"] = "url";
        }

        $skill->update($data);
        $skill->refresh();

        return response()->json([
            "success" => true,
            "message" => "Skill updated successfully.",
            "data" => new SkillResource($skill),
        ]);
    }

    // ---------------------------------------------------------------------------
    // DELETE /api/admin/skills/{skill}
    // ---------------------------------------------------------------------------

    public function destroy(Skill $skill): JsonResponse
    {
        // Remove uploaded icon file from storage
        if ($skill->icon_type === "upload" && $skill->icon_url) {
            Storage::disk("public")->delete($skill->icon_url);
        }

        $skill->delete();

        return response()->json([
            "success" => true,
            "message" => "Skill deleted successfully.",
        ]);
    }

    // ---------------------------------------------------------------------------
    // POST /api/admin/skills/reorder
    // ---------------------------------------------------------------------------

    public function reorder(Request $request): JsonResponse
    {
        $request->validate([
            "order" => ["required", "array"],
            "order.*" => ["integer"],
        ]);

        foreach ($request->input("order") as $index => $id) {
            Skill::where("id", $id)->update(["sort_order" => $index]);
        }

        return response()->json([
            "success" => true,
            "message" => "Skills reordered successfully.",
        ]);
    }

    // ---------------------------------------------------------------------------
    // PATCH /api/admin/skills/{skill}/toggle-visibility
    // ---------------------------------------------------------------------------

    public function toggleVisibility(Skill $skill): JsonResponse
    {
        $skill->update(["is_visible" => !$skill->is_visible]);

        return response()->json([
            "success" => true,
            "message" => $skill->is_visible
                ? "Skill is now visible."
                : "Skill is now hidden.",
            "data" => new SkillResource($skill),
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/admin/skills/categories
    // ---------------------------------------------------------------------------

    public function categories(): JsonResponse
    {
        $categories = Skill::CATEGORIES;

        $counts = Skill::selectRaw("category, COUNT(*) as count")
            ->groupBy("category")
            ->pluck("count", "category");

        $result = collect($categories)
            ->map(
                fn($cat) => [
                    "value" => $cat,
                    "label" => ucfirst($cat),
                    "count" => $counts->get($cat, 0),
                ],
            )
            ->values();

        return response()->json([
            "success" => true,
            "data" => $result,
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/admin/skills/levels
    // ---------------------------------------------------------------------------

    public function levels(): JsonResponse
    {
        $levels = Skill::LEVELS;

        $counts = Skill::selectRaw("level, COUNT(*) as count")
            ->groupBy("level")
            ->pluck("count", "level");

        $result = collect($levels)
            ->map(
                fn($lvl) => [
                    "value" => $lvl,
                    "label" => ucfirst($lvl),
                    "count" => $counts->get($lvl, 0),
                    "range" => Skill::LEVEL_PROFICIENCY_MAP[$lvl] ?? [0, 100],
                ],
            )
            ->values();

        return response()->json([
            "success" => true,
            "data" => $result,
        ]);
    }
}
