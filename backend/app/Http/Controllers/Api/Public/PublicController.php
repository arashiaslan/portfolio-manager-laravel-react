<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\MessageRequest;
use App\Http\Resources\ExperienceResource;
use App\Http\Resources\MessageResource;
use App\Http\Resources\ProfileResource;
use App\Http\Resources\ProjectResource;
use App\Http\Resources\SkillResource;
use App\Models\Experience;
use App\Models\Message;
use App\Models\Profile;
use App\Models\Project;
use App\Models\Setting;
use App\Models\Skill;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicController extends Controller
{
    // ---------------------------------------------------------------------------
    // GET /api/public/home
    // Returns everything the home page needs in a single request
    // ---------------------------------------------------------------------------

    public function home(): JsonResponse
    {
        // Profile (first user's profile)
        $profile = Profile::first();

        // Featured + published projects (up to 6)
        $featuredProjects = Project::with("images")
            ->featured()
            ->orderBy("sort_order")
            ->orderByDesc("created_at")
            ->limit(6)
            ->get();

        // Visible skills grouped by category
        $skills = Skill::visible()->ordered()->get()->groupBy("category");

        // Work experiences (latest 3 for preview)
        $workExperiences = Experience::work()->ordered()->limit(3)->get();

        return response()->json([
            "success" => true,
            "data" => [
                "profile" => $profile ? new ProfileResource($profile) : null,
                "featured_projects" => ProjectResource::collection(
                    $featuredProjects,
                ),
                "skills" => $skills->map(
                    fn($group) => SkillResource::collection($group),
                ),
                "work_experiences" => ExperienceResource::collection(
                    $workExperiences,
                ),
            ],
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/public/profile
    // ---------------------------------------------------------------------------

    public function profile(): JsonResponse
    {
        $profile = Profile::first();

        return response()->json([
            "success" => true,
            "data" => $profile ? new ProfileResource($profile) : null,
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/public/projects
    // Supports ?category=, ?search=, ?per_page=, ?page=
    // ---------------------------------------------------------------------------

    public function projects(Request $request): JsonResponse
    {
        $query = Project::with("images")
            ->published()
            ->orderBy("sort_order")
            ->orderByDesc("created_at");

        // Filter by category
        if ($category = $request->get("category")) {
            $query->where("category", $category);
        }

        // Search
        if ($search = $request->get("search")) {
            $query->where(function ($q) use ($search) {
                $q->where("title", "like", "%{$search}%")
                    ->orWhere("description", "like", "%{$search}%")
                    ->orWhere("category", "like", "%{$search}%");
            });
        }

        // Featured only
        if ($request->boolean("featured")) {
            $query->where("is_featured", true);
        }

        $perPage = min((int) $request->get("per_page", 12), 50);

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
    // GET /api/public/projects/categories
    // Returns distinct published project categories
    // ---------------------------------------------------------------------------

    public function projectCategories(): JsonResponse
    {
        $categories = Project::published()
            ->whereNotNull("category")
            ->distinct()
            ->orderBy("category")
            ->pluck("category");

        return response()->json([
            "success" => true,
            "data" => $categories,
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/public/projects/{slug}
    // ---------------------------------------------------------------------------

    public function project(string $slug): JsonResponse
    {
        $project = Project::with("images")
            ->published()
            ->where("slug", $slug)
            ->firstOrFail();

        // Fetch related projects (same category, exclude current)
        $related = Project::with("images")
            ->published()
            ->where("category", $project->category)
            ->where("id", "!=", $project->id)
            ->orderBy("sort_order")
            ->limit(3)
            ->get();

        return response()->json([
            "success" => true,
            "data" => [
                "project" => new ProjectResource($project),
                "related" => ProjectResource::collection($related),
            ],
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/public/skills
    // Returns all visible skills, optionally grouped by category
    // ---------------------------------------------------------------------------

    public function skills(Request $request): JsonResponse
    {
        $query = Skill::visible()->ordered();

        if ($category = $request->get("category")) {
            $query->where("category", $category);
        }

        $skills = $query->get();

        if ($request->boolean("grouped")) {
            $grouped = $skills->groupBy("category");

            return response()->json([
                "success" => true,
                "data" => $grouped->map(
                    fn($group) => SkillResource::collection($group),
                ),
            ]);
        }

        return response()->json([
            "success" => true,
            "data" => SkillResource::collection($skills),
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/public/experiences
    // Returns all experiences, optionally filtered by type
    // ---------------------------------------------------------------------------

    public function experiences(Request $request): JsonResponse
    {
        $query = Experience::ordered();

        if ($type = $request->get("type")) {
            $query->where("type", $type);
        }

        $experiences = $query->get();

        if ($request->boolean("grouped")) {
            $grouped = $experiences->groupBy("type");

            return response()->json([
                "success" => true,
                "data" => [
                    "work" => ExperienceResource::collection(
                        $grouped->get("work", collect()),
                    ),
                    "education" => ExperienceResource::collection(
                        $grouped->get("education", collect()),
                    ),
                ],
            ]);
        }

        return response()->json([
            "success" => true,
            "data" => ExperienceResource::collection($experiences),
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/public/about
    // Returns profile + experiences + skills for the About page
    // ---------------------------------------------------------------------------

    public function about(): JsonResponse
    {
        $profile = Profile::first();

        $workExperiences = Experience::work()->ordered()->get();
        $education = Experience::education()->ordered()->get();

        $skills = Skill::visible()->ordered()->get()->groupBy("category");

        return response()->json([
            "success" => true,
            "data" => [
                "profile" => $profile ? new ProfileResource($profile) : null,
                "work_experiences" => ExperienceResource::collection(
                    $workExperiences,
                ),
                "education" => ExperienceResource::collection($education),
                "skills" => $skills->map(
                    fn($group) => SkillResource::collection($group),
                ),
            ],
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/public/resume
    // Returns full resume data: profile + work + education + skills
    // ---------------------------------------------------------------------------

    public function resume(): JsonResponse
    {
        $profile = Profile::first();
        $work = Experience::work()->ordered()->get();
        $education = Experience::education()->ordered()->get();
        $skills = Skill::visible()->ordered()->get();

        return response()->json([
            "success" => true,
            "data" => [
                "profile" => $profile ? new ProfileResource($profile) : null,
                "work" => ExperienceResource::collection($work),
                "education" => ExperienceResource::collection($education),
                "skills" => SkillResource::collection($skills),
            ],
        ]);
    }

    // ---------------------------------------------------------------------------
    // POST /api/public/contact
    // Stores a new contact message from the public contact form
    // ---------------------------------------------------------------------------

    public function contact(MessageRequest $request): JsonResponse
    {
        $message = Message::create([
            "name" => $request->validated("name"),
            "email" => $request->validated("email"),
            "subject" => $request->validated("subject"),
            "body" => $request->validated("body"),
            "ip_address" => $request->ip(),
        ]);

        return response()->json(
            [
                "success" => true,
                "message" =>
                    "Your message has been sent successfully. I will get back to you soon!",
                "data" => [
                    "id" => $message->id,
                    "created_at" => $message->created_at?->toISOString(),
                ],
            ],
            201,
        );
    }

    // ---------------------------------------------------------------------------
    // GET /api/public/settings
    // Returns public-safe site settings (SEO, theme, etc.)
    // ---------------------------------------------------------------------------

    public function settings(): JsonResponse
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
