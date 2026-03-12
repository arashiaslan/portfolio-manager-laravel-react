<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Experience extends Model
{
    protected $fillable = [
        'title',
        'organization',
        'location',
        'start_date',
        'end_date',
        'is_current',
        'description',
        'type',
        'organization_url',
        'organization_logo',
        'sort_order',
    ];

    protected $casts = [
        'start_date'  => 'date',
        'end_date'    => 'date',
        'is_current'  => 'boolean',
        'sort_order'  => 'integer',
    ];

    protected $appends = [
        'organization_logo_url',
        'duration',
        'period',
    ];

    protected $hidden = [
        'organization_logo',
    ];

    // ---------------------------------------------------------------------------
    // Constants
    // ---------------------------------------------------------------------------

    const TYPES = ['work', 'education'];

    // ---------------------------------------------------------------------------
    // Accessors
    // ---------------------------------------------------------------------------

    public function getOrganizationLogoUrlAttribute(): ?string
    {
        if (!$this->organization_logo) {
            return null;
        }

        if (str_starts_with($this->organization_logo, 'http')) {
            return $this->organization_logo;
        }

        return Storage::disk('public')->url($this->organization_logo);
    }

    public function getDurationAttribute(): string
    {
        $start = $this->start_date;
        $end   = $this->is_current ? now() : $this->end_date;

        if (!$start || !$end) {
            return '';
        }

        $months = $start->diffInMonths($end);
        $years  = intdiv($months, 12);
        $rem    = $months % 12;

        if ($years > 0 && $rem > 0) {
            return "{$years} yr " . ($rem === 1 ? '1 mo' : "{$rem} mos");
        }

        if ($years > 0) {
            return $years === 1 ? '1 yr' : "{$years} yrs";
        }

        return $rem <= 1 ? '1 mo' : "{$rem} mos";
    }

    public function getPeriodAttribute(): string
    {
        if (!$this->start_date) {
            return '';
        }

        $start = $this->start_date->format('M Y');
        $end   = $this->is_current ? 'Present' : ($this->end_date ? $this->end_date->format('M Y') : 'Present');

        return "{$start} – {$end}";
    }

    // ---------------------------------------------------------------------------
    // Scopes
    // ---------------------------------------------------------------------------

    public function scopeWork($query)
    {
        return $query->where('type', 'work');
    }

    public function scopeEducation($query)
    {
        return $query->where('type', 'education');
    }

    public function scopeOrdered($query)
    {
        return $query->orderBy('sort_order')->orderByDesc('start_date');
    }
}
