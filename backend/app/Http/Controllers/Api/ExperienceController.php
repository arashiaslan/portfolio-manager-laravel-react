<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ExperienceRequest;
use App\Http\Resources\ExperienceResource;
use App\Models\Experience;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ExperienceController extends Controller
{
    // ---------------------------------------------------------------------------
    // GET /api/admin/experiences
    // ---------------------------------------------------------------------------

    public function index(Request $request): JsonResponse
    {
        $query = Experience::query();

        // Search
        if ($search = $request->get("search")) {
            $query->where(function ($q) use ($search) {
                $q->where("title", "like", "%{$search}%")
                    ->orWhere("organization", "like", "%{$search}%")
                    ->orWhere("description", "like", "%{$search}%");
            });
        }

        // Filter by type
        if ($type = $request->get("type")) {
            $query->where("type", $type);
        }

        // Filter by current
        if ($request->has("is_current") && $request->get("is_current") !== "") {
            $query->where(
                "is_current",
                filter_var(
                    $request->get("is_current"),
                    FILTER_VALIDATE_BOOLEAN,
                ),
            );
        }

        // Sort
        $sortBy = $request->get("sort_by", "sort_order");
        $sortDir = $request->get("sort_dir", "asc");

        $allowedSorts = [
            "sort_order",
            "title",
            "organization",
            "start_date",
            "end_date",
            "type",
            "created_at",
        ];

        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir === "desc" ? "desc" : "asc");
        }

        // Secondary sort: newest start_date first when using sort_order
        if ($sortBy === "sort_order") {
            $query->orderByDesc("start_date");
        }

        // Return all or paginated
        if ($request->boolean("all")) {
            $experiences = $query->get();

            return response()->json([
                "success" => true,
                "data" => ExperienceResource::collection($experiences),
            ]);
        }

        $perPage = min((int) $request->get("per_page", 20), 100);
        $experiences = $query->paginate($perPage);

        return response()->json([
            "success" => true,
            "data" => ExperienceResource::collection($experiences->items()),
            "meta" => [
                "current_page" => $experiences->currentPage(),
                "last_page" => $experiences->lastPage(),
                "per_page" => $experiences->perPage(),
                "total" => $experiences->total(),
                "from" => $experiences->firstItem(),
                "to" => $experiences->lastItem(),
            ],
        ]);
    }

    // ---------------------------------------------------------------------------
    // POST /api/admin/experiences
    // ---------------------------------------------------------------------------

    public function store(ExperienceRequest $request): JsonResponse
    {
        $data = $request->except(["organization_logo"]);

        // Handle logo upload
        if ($request->hasFile("organization_logo")) {
            $data["organization_logo"] = $request
                ->file("organization_logo")
                ->store("experiences/logos", "public");
        }

        $experience = Experience::create($data);

        return response()->json(
            [
                "success" => true,
                "message" => "Experience entry created successfully.",
                "data" => new ExperienceResource($experience),
            ],
            201,
        );
    }

    // ---------------------------------------------------------------------------
    // GET /api/admin/experiences/{experience}
    // ---------------------------------------------------------------------------

    public function show(Experience $experience): JsonResponse
    {
        return response()->json([
            "success" => true,
            "data" => new ExperienceResource($experience),
        ]);
    }

    // ---------------------------------------------------------------------------
    // PUT/PATCH /api/admin/experiences/{experience}
    // ---------------------------------------------------------------------------

    public function update(
        ExperienceRequest $request,
        Experience $experience,
    ): JsonResponse {
        $data = $request->except(["organization_logo"]);

        // Handle logo upload
        if ($request->hasFile("organization_logo")) {
            // Delete old logo if it was stored locally
            if (
                $experience->organization_logo &&
                !str_starts_with($experience->organization_logo, "http")
            ) {
                Storage::disk("public")->delete($experience->organization_logo);
            }

            $data["organization_logo"] = $request
                ->file("organization_logo")
                ->store("experiences/logos", "public");
        }

        // Handle explicit logo removal
        if ($request->boolean("remove_logo")) {
            if (
                $experience->organization_logo &&
                !str_starts_with($experience->organization_logo, "http")
            ) {
                Storage::disk("public")->delete($experience->organization_logo);
            }
            $data["organization_logo"] = null;
        }

        $experience->update($data);
        $experience->refresh();

        return response()->json([
            "success" => true,
            "message" => "Experience entry updated successfully.",
            "data" => new ExperienceResource($experience),
        ]);
    }

    // ---------------------------------------------------------------------------
    // DELETE /api/admin/experiences/{experience}
    // ---------------------------------------------------------------------------

    public function destroy(Experience $experience): JsonResponse
    {
        // Remove uploaded logo from storage
        if (
            $experience->organization_logo &&
            !str_starts_with($experience->organization_logo, "http")
        ) {
            Storage::disk("public")->delete($experience->organization_logo);
        }

        $experience->delete();

        return response()->json([
            "success" => true,
            "message" => "Experience entry deleted successfully.",
        ]);
    }

    // ---------------------------------------------------------------------------
    // POST /api/admin/experiences/reorder
    // ---------------------------------------------------------------------------

    public function reorder(Request $request): JsonResponse
    {
        $request->validate([
            "order" => ["required", "array"],
            "order.*" => ["integer"],
        ]);

        foreach ($request->input("order") as $index => $id) {
            Experience::where("id", $id)->update(["sort_order" => $index]);
        }

        return response()->json([
            "success" => true,
            "message" => "Experiences reordered successfully.",
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/admin/experiences/work
    // ---------------------------------------------------------------------------

    public function work(Request $request): JsonResponse
    {
        $experiences = Experience::work()->ordered()->get();

        return response()->json([
            "success" => true,
            "data" => ExperienceResource::collection($experiences),
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/admin/experiences/education
    // ---------------------------------------------------------------------------

    public function education(Request $request): JsonResponse
    {
        $experiences = Experience::education()->ordered()->get();

        return response()->json([
            "success" => true,
            "data" => ExperienceResource::collection($experiences),
        ]);
    }
}
