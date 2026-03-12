<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProfileResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                => $this->id,
            'user_id'           => $this->user_id,
            'full_name'         => $this->full_name,
            'title'             => $this->title,
            'bio'               => $this->bio,
            'short_description' => $this->short_description,
            'email'             => $this->email,
            'phone'             => $this->phone,
            'location'          => $this->location,
            'photo_url'         => $this->photo_url,
            'cv_url'            => $this->cv_url,
            'github_url'        => $this->github_url,
            'linkedin_url'      => $this->linkedin_url,
            'twitter_url'       => $this->twitter_url,
            'website_url'       => $this->website_url,
            'youtube_url'       => $this->youtube_url,
            'instagram_url'     => $this->instagram_url,
            'created_at'        => $this->created_at?->toISOString(),
            'updated_at'        => $this->updated_at?->toISOString(),
        ];
    }
}
