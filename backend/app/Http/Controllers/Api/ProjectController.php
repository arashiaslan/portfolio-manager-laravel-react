<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use App\Models\ProjectImage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ProjectController extends Controller
{
    // ---------------------------------------------------------------------------
    // GET /api/admin/projects
    // ---------------------------------------------------------------------------

    public function index(Request $request): JsonResponse
    {
        $query = Project::with("images")->withCount("images");

        // Search
        if ($search = $request->get("search")) {
            $query->where(function ($q) use ($search) {
                $q->where("title", "like", "%{$search}%")
                    ->orWhere("description", "like", "%{$search}%")
                    ->orWhere("category", "like", "%{$search}%");
            });
        }

        // Filter by category
        if ($category = $request->get("category")) {
            $query->where("category", $category);
        }

        // Filter by status
        if ($status = $request->get("status")) {
            $query->where("status", $status);
        }

        // Filter by featured
        if (
            $request->has("is_featured") &&
            $request->get("is_featured") !== ""
        ) {
            $query->where(
                "is_featured",
                filter_var(
                    $request->get("is_featured"),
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
            "category",
            "status",
            "created_at",
            "updated_at",
        ];
        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir === "desc" ? "desc" : "asc");
        }

        // Pagination
        $perPage = min((int) $request->get("per_page", 15), 100);

        if ($request->boolean("all")) {
            $projects = $query->get();
            return response()->json([
                "success" => true,
                "data" => ProjectResource::collection($projects),
            ]);
        }

        $projects = $query->paginate($perPage);

        return response()->json([
            "success" => true,
            "data" => ProjectResource::collection($projects->items()),
            "meta" => [
                "current_page" => $projects->currentPage(),
                "last_page" => $projects->lastPage(),
                "per_page" => $projects->perPage(),
                "total" => $projects->total(),
                "from" => $projects->firstItem(),
                "to" => $projects->lastItem(),
            ],
        ]);
    }

    // ---------------------------------------------------------------------------
    // POST /api/admin/projects
    // ---------------------------------------------------------------------------

    public function store(ProjectRequest $request): JsonResponse
    {
        DB::beginTransaction();

        try {
            $data = $request->except(["thumbnail", "images", "remove_images"]);

            // -----------------------------------------------------------------------
            // Handle thumbnail upload
            // -----------------------------------------------------------------------
            if ($request->hasFile("thumbnail")) {
                $data["thumbnail"] = $request
                    ->file("thumbnail")
                    ->store("projects/thumbnails", "public");
            }

            $project = Project::create($data);

            // -----------------------------------------------------------------------
            // Handle gallery images upload
            // -----------------------------------------------------------------------
            if ($request->hasFile("images")) {
                $this->storeProjectImages($project, $request->file("images"));
            }

            DB::commit();

            $project->load("images");

            return response()->json(
                [
                    "success" => true,
                    "message" => "Project created successfully.",
                    "data" => new ProjectResource($project),
                ],
                201,
            );
        } catch (\Throwable $e) {
            DB::rollBack();

            return response()->json(
                [
                    "success" => false,
                    "message" => "Failed to create project.",
                    "error" => config("app.debug")
                        ? $e->getMessage()
                        : "An unexpected error occurred.",
                ],
                500,
            );
        }
    }

    // ---------------------------------------------------------------------------
    // GET /api/admin/projects/{project}
    // ---------------------------------------------------------------------------

    public function show(Project $project): JsonResponse
    {
        $project->load("images");

        return response()->json([
            "success" => true,
            "data" => new ProjectResource($project),
        ]);
    }

    // ---------------------------------------------------------------------------
    // PUT/PATCH /api/admin/projects/{project}
    // ---------------------------------------------------------------------------

    public function update(
        ProjectRequest $request,
        Project $project,
    ): JsonResponse {
        DB::beginTransaction();

        try {
            $data = $request->except(["thumbnail", "images", "remove_images"]);

            // -----------------------------------------------------------------------
            // Handle thumbnail upload
            // -----------------------------------------------------------------------
            if ($request->hasFile("thumbnail")) {
                // Delete old thumbnail
                if (
                    $project->thumbnail &&
                    !str_starts_with($project->thumbnail, "http")
                ) {
                    Storage::disk("public")->delete($project->thumbnail);
                }

                $data["thumbnail"] = $request
                    ->file("thumbnail")
                    ->store("projects/thumbnails", "public");
            }

            // -----------------------------------------------------------------------
            // Handle explicit thumbnail removal
            // -----------------------------------------------------------------------
            if ($request->boolean("remove_thumbnail")) {
                if (
                    $project->thumbnail &&
                    !str_starts_with($project->thumbnail, "http")
                ) {
                    Storage::disk("public")->delete($project->thumbnail);
                }
                $data["thumbnail"] = null;
            }

            // -----------------------------------------------------------------------
            // Remove specific gallery images by ID
            // -----------------------------------------------------------------------
            $removeIds = $request->input("remove_images", []);
            if (!empty($removeIds)) {
                $imagesToRemove = ProjectImage::whereIn("id", $removeIds)
                    ->where("project_id", $project->id)
                    ->get();

                foreach ($imagesToRemove as $img) {
                    if (!str_starts_with($img->image_path, "http")) {
                        Storage::disk("public")->delete($img->image_path);
                    }
                    $img->delete();
                }
            }

            // -----------------------------------------------------------------------
            // Upload new gallery images
            // -----------------------------------------------------------------------
            if ($request->hasFile("images")) {
                $this->storeProjectImages($project, $request->file("images"));
            }

            $project->update($data);

            DB::commit();

            $project->load("images");

            return response()->json([
                "success" => true,
                "message" => "Project updated successfully.",
                "data" => new ProjectResource($project),
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();

            return response()->json(
                [
                    "success" => false,
                    "message" => "Failed to update project.",
                    "error" => config("app.debug")
                        ? $e->getMessage()
                        : "An unexpected error occurred.",
                ],
                500,
            );
        }
    }

    // ---------------------------------------------------------------------------
    // DELETE /api/admin/projects/{project}
    // ---------------------------------------------------------------------------

    public function destroy(Project $project): JsonResponse
    {
        DB::beginTransaction();

        try {
            // Delete thumbnail
            if (
                $project->thumbnail &&
                !str_starts_with($project->thumbnail, "http")
            ) {
                Storage::disk("public")->delete($project->thumbnail);
            }

            // Delete all gallery images
            foreach ($project->images as $image) {
                if (!str_starts_with($image->image_path, "http")) {
                    Storage::disk("public")->delete($image->image_path);
                }
            }

            $project->delete(); // cascade deletes project_images rows

            DB::commit();

            return response()->json([
                "success" => true,
                "message" => "Project deleted successfully.",
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();

            return response()->json(
                [
                    "success" => false,
                    "message" => "Failed to delete project.",
                    "error" => config("app.debug")
                        ? $e->getMessage()
                        : "An unexpected error occurred.",
                ],
                500,
            );
        }
    }

    // ---------------------------------------------------------------------------
    // PATCH /api/admin/projects/{project}/toggle-featured
    // ---------------------------------------------------------------------------

    public function toggleFeatured(Project $project): JsonResponse
    {
        $project->update(["is_featured" => !$project->is_featured]);

        return response()->json([
            "success" => true,
            "message" => $project->is_featured
                ? "Project marked as featured."
                : "Project removed from featured.",
            "data" => new ProjectResource($project->load("images")),
        ]);
    }

    // ---------------------------------------------------------------------------
    // PATCH /api/admin/projects/{project}/toggle-status
    // ---------------------------------------------------------------------------

    public function toggleStatus(Project $project): JsonResponse
    {
        $newStatus = $project->status === "published" ? "draft" : "published";
        $project->update(["status" => $newStatus]);

        return response()->json([
            "success" => true,
            "message" => "Project status changed to \"{$newStatus}\".",
            "data" => new ProjectResource($project->load("images")),
        ]);
    }

    // ---------------------------------------------------------------------------
    // POST /api/admin/projects/reorder
    // ---------------------------------------------------------------------------

    public function reorder(Request $request): JsonResponse
    {
        $request->validate([
            "order" => ["required", "array"],
            "order.*" => ["integer"],
        ]);

        $order = $request->input("order"); // [id, id, id, ...]

        foreach ($order as $index => $id) {
            Project::where("id", $id)->update(["sort_order" => $index]);
        }

        return response()->json([
            "success" => true,
            "message" => "Projects reordered successfully.",
        ]);
    }

    // ---------------------------------------------------------------------------
    // DELETE /api/admin/projects/{project}/images/{image}
    // ---------------------------------------------------------------------------

    public function destroyImage(
        Project $project,
        ProjectImage $image,
    ): JsonResponse {
        if ($image->project_id !== $project->id) {
            return response()->json(
                [
                    "success" => false,
                    "message" => "Image does not belong to this project.",
                ],
                403,
            );
        }

        if (!str_starts_with($image->image_path, "http")) {
            Storage::disk("public")->delete($image->image_path);
        }

        $image->delete();

        return response()->json([
            "success" => true,
            "message" => "Project image deleted successfully.",
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/admin/projects/categories
    // ---------------------------------------------------------------------------

    public function categories(): JsonResponse
    {
        $categories = Project::published()
            ->whereNotNull("category")
            ->distinct()
            ->pluck("category")
            ->sort()
            ->values();

        return response()->json([
            "success" => true,
            "data" => $categories,
        ]);
    }

    // ---------------------------------------------------------------------------
    // Internal helpers
    // ---------------------------------------------------------------------------

    /**
     * Store multiple gallery images for a project.
     *
     * @param  Project        $project
     * @param  \Illuminate\Http\UploadedFile[]  $files
     */
    protected function storeProjectImages(Project $project, array $files): void
    {
        $maxOrder = $project->images()->max("sort_order") ?? -1;

        foreach ($files as $index => $file) {
            $path = $file->store("projects/{$project->id}/images", "public");

            ProjectImage::create([
                "project_id" => $project->id,
                "image_path" => $path,
                "sort_order" => $maxOrder + $index + 1,
            ]);
        }
    }
}
