<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\MessageResource;
use App\Models\Message;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    // ---------------------------------------------------------------------------
    // GET /api/admin/messages
    // ---------------------------------------------------------------------------

    public function index(Request $request): JsonResponse
    {
        $query = Message::query();

        // Search
        if ($search = $request->get("search")) {
            $query->where(function ($q) use ($search) {
                $q->where("name", "like", "%{$search}%")
                    ->orWhere("email", "like", "%{$search}%")
                    ->orWhere("subject", "like", "%{$search}%")
                    ->orWhere("body", "like", "%{$search}%");
            });
        }

        // Filter by read status
        if ($request->has("is_read") && $request->get("is_read") !== "") {
            $query->where(
                "is_read",
                filter_var($request->get("is_read"), FILTER_VALIDATE_BOOLEAN),
            );
        }

        // Sort
        $sortBy = $request->get("sort_by", "created_at");
        $sortDir = $request->get("sort_dir", "desc");

        $allowedSorts = [
            "created_at",
            "name",
            "email",
            "subject",
            "is_read",
            "read_at",
        ];

        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir === "asc" ? "asc" : "desc");
        }

        // Return all or paginated
        if ($request->boolean("all")) {
            $messages = $query->get();

            return response()->json([
                "success" => true,
                "data" => MessageResource::collection($messages),
            ]);
        }

        $perPage = min((int) $request->get("per_page", 15), 100);
        $messages = $query->paginate($perPage);

        return response()->json([
            "success" => true,
            "data" => MessageResource::collection($messages->items()),
            "meta" => [
                "current_page" => $messages->currentPage(),
                "last_page" => $messages->lastPage(),
                "per_page" => $messages->perPage(),
                "total" => $messages->total(),
                "from" => $messages->firstItem(),
                "to" => $messages->lastItem(),
                "unread_count" => Message::unread()->count(),
            ],
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/admin/messages/{message}
    // ---------------------------------------------------------------------------

    public function show(Message $message): JsonResponse
    {
        // Auto-mark as read when the admin opens a message
        if (!$message->is_read) {
            $message->markAsRead();
        }

        return response()->json([
            "success" => true,
            "data" => new MessageResource($message),
        ]);
    }

    // ---------------------------------------------------------------------------
    // PATCH /api/admin/messages/{message}/read
    // ---------------------------------------------------------------------------

    public function markRead(Message $message): JsonResponse
    {
        $message->markAsRead();

        return response()->json([
            "success" => true,
            "message" => "Message marked as read.",
            "data" => new MessageResource($message),
        ]);
    }

    // ---------------------------------------------------------------------------
    // PATCH /api/admin/messages/{message}/unread
    // ---------------------------------------------------------------------------

    public function markUnread(Message $message): JsonResponse
    {
        $message->markAsUnread();

        return response()->json([
            "success" => true,
            "message" => "Message marked as unread.",
            "data" => new MessageResource($message),
        ]);
    }

    // ---------------------------------------------------------------------------
    // POST /api/admin/messages/mark-all-read
    // ---------------------------------------------------------------------------

    public function markAllRead(Request $request): JsonResponse
    {
        $count = Message::unread()->update([
            "is_read" => true,
            "read_at" => now(),
        ]);

        return response()->json([
            "success" => true,
            "message" => "{$count} message(s) marked as read.",
            "data" => [
                "updated_count" => $count,
            ],
        ]);
    }

    // ---------------------------------------------------------------------------
    // DELETE /api/admin/messages/{message}
    // ---------------------------------------------------------------------------

    public function destroy(Message $message): JsonResponse
    {
        $message->delete();

        return response()->json([
            "success" => true,
            "message" => "Message deleted successfully.",
        ]);
    }

    // ---------------------------------------------------------------------------
    // DELETE /api/admin/messages  (bulk delete)
    // ---------------------------------------------------------------------------

    public function bulkDestroy(Request $request): JsonResponse
    {
        $request->validate([
            "ids" => ["required", "array", "min:1"],
            "ids.*" => ["integer"],
        ]);

        $count = Message::whereIn("id", $request->input("ids"))->delete();

        return response()->json([
            "success" => true,
            "message" => "{$count} message(s) deleted successfully.",
            "data" => [
                "deleted_count" => $count,
            ],
        ]);
    }

    // ---------------------------------------------------------------------------
    // POST /api/admin/messages/bulk-read
    // ---------------------------------------------------------------------------

    public function bulkMarkRead(Request $request): JsonResponse
    {
        $request->validate([
            "ids" => ["required", "array", "min:1"],
            "ids.*" => ["integer"],
        ]);

        $count = Message::whereIn("id", $request->input("ids"))
            ->where("is_read", false)
            ->update([
                "is_read" => true,
                "read_at" => now(),
            ]);

        return response()->json([
            "success" => true,
            "message" => "{$count} message(s) marked as read.",
            "data" => [
                "updated_count" => $count,
            ],
        ]);
    }

    // ---------------------------------------------------------------------------
    // GET /api/admin/messages/stats
    // ---------------------------------------------------------------------------

    public function stats(): JsonResponse
    {
        return response()->json([
            "success" => true,
            "data" => [
                "total" => Message::count(),
                "unread" => Message::unread()->count(),
                "read" => Message::read()->count(),
                "today" => Message::whereDate("created_at", today())->count(),
                "this_week" => Message::whereBetween("created_at", [
                    now()->startOfWeek(),
                    now()->endOfWeek(),
                ])->count(),
                "this_month" => Message::whereMonth("created_at", now()->month)
                    ->whereYear("created_at", now()->year)
                    ->count(),
            ],
        ]);
    }
}
