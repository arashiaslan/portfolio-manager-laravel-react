<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProfileUpdateRequest;
use App\Http\Resources\ProfileResource;
use App\Models\Profile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    // ---------------------------------------------------------------------------
    // GET /api/admin/profile
    // ---------------------------------------------------------------------------

    public function show(Request $request): JsonResponse
    {
        $profile = Profile::firstOrCreate(
            ["user_id" => $request->user()->id],
            [
                "full_name" => $request->user()->name,
                "email" => $request->user()->email,
            ],
        );

        return response()->json([
            "success" => true,
            "data" => new ProfileResource($profile),
        ]);
    }

    // ---------------------------------------------------------------------------
    // PUT/PATCH /api/admin/profile
    // ---------------------------------------------------------------------------

    public function update(ProfileUpdateRequest $request): JsonResponse
    {
        $profile = Profile::firstOrCreate(
            ["user_id" => $request->user()->id],
            [
                "full_name" => $request->user()->name,
                "email" => $request->user()->email,
            ],
        );

        $data = $request->except(["photo", "cv_file"]);

        // -----------------------------------------------------------------------
        // Handle profile photo upload
        // -----------------------------------------------------------------------
        if ($request->hasFile("photo")) {
            // Delete old photo if it exists and is stored locally
            if ($profile->photo && !str_starts_with($profile->photo, "http")) {
                Storage::disk("public")->delete($profile->photo);
            }

            $path = $request->file("photo")->store("profiles/photos", "public");
            $data["photo"] = $path;
        }

        // -----------------------------------------------------------------------
        // Handle CV file upload
        // -----------------------------------------------------------------------
        if ($request->hasFile("cv_file")) {
            // Delete old CV if it exists and is stored locally
            if (
                $profile->cv_file &&
                !str_starts_with($profile->cv_file, "http")
            ) {
                Storage::disk("public")->delete($profile->cv_file);
            }

            $path = $request->file("cv_file")->store("profiles/cv", "public");
            $data["cv_file"] = $path;
        }

        // -----------------------------------------------------------------------
        // Handle explicit removal of photo
        // -----------------------------------------------------------------------
        if ($request->boolean("remove_photo")) {
            if ($profile->photo && !str_starts_with($profile->photo, "http")) {
                Storage::disk("public")->delete($profile->photo);
            }
            $data["photo"] = null;
        }

        // -----------------------------------------------------------------------
        // Handle explicit removal of CV
        // -----------------------------------------------------------------------
        if ($request->boolean("remove_cv")) {
            if (
                $profile->cv_file &&
                !str_starts_with($profile->cv_file, "http")
            ) {
                Storage::disk("public")->delete($profile->cv_file);
            }
            $data["cv_file"] = null;
        }

        $profile->update($data);
        $profile->refresh();

        return response()->json([
            "success" => true,
            "message" => "Profile updated successfully.",
            "data" => new ProfileResource($profile),
        ]);
    }

    // ---------------------------------------------------------------------------
    // DELETE /api/admin/profile/photo
    // ---------------------------------------------------------------------------

    public function deletePhoto(Request $request): JsonResponse
    {
        $profile = Profile::where(
            "user_id",
            $request->user()->id,
        )->firstOrFail();

        if ($profile->photo && !str_starts_with($profile->photo, "http")) {
            Storage::disk("public")->delete($profile->photo);
        }

        $profile->update(["photo" => null]);

        return response()->json([
            "success" => true,
            "message" => "Profile photo removed successfully.",
            "data" => new ProfileResource($profile->refresh()),
        ]);
    }

    // ---------------------------------------------------------------------------
    // DELETE /api/admin/profile/cv
    // ---------------------------------------------------------------------------

    public function deleteCv(Request $request): JsonResponse
    {
        $profile = Profile::where(
            "user_id",
            $request->user()->id,
        )->firstOrFail();

        if ($profile->cv_file && !str_starts_with($profile->cv_file, "http")) {
            Storage::disk("public")->delete($profile->cv_file);
        }

        $profile->update(["cv_file" => null]);

        return response()->json([
            "success" => true,
            "message" => "CV file removed successfully.",
            "data" => new ProfileResource($profile->refresh()),
        ]);
    }
}
