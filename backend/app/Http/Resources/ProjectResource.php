<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'               => $this->id,
            'title'            => $this->title,
            'slug'             => $this->slug,
            'description'      => $this->description,
            'long_description' => $this->long_description,
            'tech_stack'       => $this->tech_stack ?? [],
            'category'         => $this->category,
            'demo_url'         => $this->demo_url,
            'github_url'       => $this->github_url,
            'thumbnail_url'    => $this->thumbnail_url,
            'is_featured'      => $this->is_featured,
            'status'           => $this->status,
            'sort_order'       => $this->sort_order,
            'images'           => ProjectImageResource::collection($this->whenLoaded('images')),
            'images_count'     => $this->whenCounted('images'),
            'created_at'       => $this->created_at?->toISOString(),
            'updated_at'       => $this->updated_at?->toISOString(),
        ];
    }
}
