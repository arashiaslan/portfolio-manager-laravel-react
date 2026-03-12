<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Experience;
use App\Models\Message;
use App\Models\Project;
use App\Models\Skill;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    // ---------------------------------------------------------------------------
    // GET /api/admin/dashboard
    // ---------------------------------------------------------------------------

    public function index(Request $request): JsonResponse
    {
        // -----------------------------------------------------------------------
        // Counts
        // -----------------------------------------------------------------------
        $totalProjects = Project::count();
        $publishedProjects = Project::published()->count();
        $featuredProjects = Project::featured()->count();

        $totalSkills = Skill::count();
        $visibleSkills = Skill::visible()->count();

        $totalExperiences = Experience::count();
        $workExperiences = Experience::work()->count();
        $educationEntries = Experience::education()->count();

        $totalMessages = Message::count();
        $unreadMessages = Message::unread()->count();
        $readMessages = Message::read()->count();

        // -----------------------------------------------------------------------
        // Recent messages (latest 5, unread first)
        // -----------------------------------------------------------------------
        $recentMessages = Message::orderBy("is_read")
            ->orderByDesc("created_at")
            ->limit(5)
            ->get()
            ->map(
                fn($m) => [
                    "id" => $m->id,
                    "name" => $m->name,
                    "email" => $m->email,
                    "subject" => $m->subject,
                    "is_read" => $m->is_read,
                    "created_at" => $m->created_at?->toISOString(),
                ],
            );

        // -----------------------------------------------------------------------
        // Recent projects (latest 5)
        // -----------------------------------------------------------------------
        $recentProjects = Project::with("images")
            ->orderByDesc("created_at")
            ->limit(5)
            ->get()
            ->map(
                fn($p) => [
                    "id" => $p->id,
                    "title" => $p->title,
                    "slug" => $p->slug,
                    "category" => $p->category,
                    "is_featured" => $p->is_featured,
                    "status" => $p->status,
                    "thumbnail" => $p->thumbnail_url,
                    "created_at" => $p->created_at?->toISOString(),
                ],
            );

        // -----------------------------------------------------------------------
        // Skills grouped by category
        // -----------------------------------------------------------------------
        $skillsByCategory = Skill::visible()
            ->get()
            ->groupBy("category")
            ->map(fn($skills) => $skills->count());

        // -----------------------------------------------------------------------
        // Projects grouped by category
        // -----------------------------------------------------------------------
        $projectsByCategory = Project::published()
            ->selectRaw("category, COUNT(*) as count")
            ->groupBy("category")
            ->pluck("count", "category");

        // -----------------------------------------------------------------------
        // Projects by status
        // -----------------------------------------------------------------------
        $projectsByStatus = Project::selectRaw("status, COUNT(*) as count")
            ->groupBy("status")
            ->pluck("count", "status");

        // -----------------------------------------------------------------------
        // Response
        // -----------------------------------------------------------------------
        return response()->json([
            "success" => true,
            "data" => [
                "summary" => [
                    "projects" => [
                        "total" => $totalProjects,
                        "published" => $publishedProjects,
                        "featured" => $featuredProjects,
                        "draft" => $totalProjects - $publishedProjects,
                    ],
                    "skills" => [
                        "total" => $totalSkills,
                        "visible" => $visibleSkills,
                        "hidden" => $totalSkills - $visibleSkills,
                    ],
                    "experiences" => [
                        "total" => $totalExperiences,
                        "work" => $workExperiences,
                        "education" => $educationEntries,
                    ],
                    "messages" => [
                        "total" => $totalMessages,
                        "unread" => $unreadMessages,
                        "read" => $readMessages,
                    ],
                ],
                "charts" => [
                    "skills_by_category" => $skillsByCategory,
                    "projects_by_category" => $projectsByCategory,
                    "projects_by_status" => $projectsByStatus,
                ],
                "recent" => [
                    "messages" => $recentMessages,
                    "projects" => $recentProjects,
                ],
            ],
        ]);
    }
}
