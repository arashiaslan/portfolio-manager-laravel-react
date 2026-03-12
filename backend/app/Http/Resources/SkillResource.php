<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SkillResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'            => $this->id,
            'name'          => $this->name,
            'category'      => $this->category,
            'proficiency'   => $this->proficiency,
            'level'         => $this->level,
            'icon_url'      => $this->icon_url,
            'icon_full_url' => $this->icon_full_url,
            'icon_type'     => $this->icon_type,
            'color'         => $this->color,
            'sort_order'    => $this->sort_order,
            'is_visible'    => $this->is_visible,
            'created_at'    => $this->created_at?->toISOString(),
            'updated_at'    => $this->updated_at?->toISOString(),
        ];
    }
}
