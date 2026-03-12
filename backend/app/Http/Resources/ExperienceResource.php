<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ExperienceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                    => $this->id,
            'title'                 => $this->title,
            'organization'          => $this->organization,
            'location'              => $this->location,
            'start_date'            => $this->start_date?->format('Y-m-d'),
            'end_date'              => $this->end_date?->format('Y-m-d'),
            'is_current'            => $this->is_current,
            'description'           => $this->description,
            'type'                  => $this->type,
            'organization_url'      => $this->organization_url,
            'organization_logo_url' => $this->organization_logo_url,
            'sort_order'            => $this->sort_order,
            'duration'              => $this->duration,
            'period'                => $this->period,
            'created_at'            => $this->created_at?->toISOString(),
            'updated_at'            => $this->updated_at?->toISOString(),
        ];
    }
}
