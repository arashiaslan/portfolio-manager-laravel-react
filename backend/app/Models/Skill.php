<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Skill extends Model
{
    protected $fillable = [
        'name',
        'category',
        'proficiency',
        'level',
        'icon_url',
        'icon_type',
        'color',
        'sort_order',
        'is_visible',
    ];

    protected $casts = [
        'proficiency' => 'integer',
        'sort_order'  => 'integer',
        'is_visible'  => 'boolean',
    ];

    protected $appends = [
        'icon_full_url',
    ];

    protected $hidden = [];

    // ---------------------------------------------------------------------------
    // Constants
    // ---------------------------------------------------------------------------

    const CATEGORIES = [
        'frontend',
        'backend',
        'database',
        'devops',
        'mobile',
        'tools',
        'design',
        'other',
    ];

    const LEVELS = [
        'beginner',
        'elementary',
        'intermediate',
        'advanced',
        'expert',
    ];

    const LEVEL_PROFICIENCY_MAP = [
        'beginner'     => [0, 20],
        'elementary'   => [21, 40],
        'intermediate' => [41, 60],
        'advanced'     => [61, 80],
        'expert'       => [81, 100],
    ];

    // ---------------------------------------------------------------------------
    // Boot
    // ---------------------------------------------------------------------------

    protected static function boot(): void
    {
        parent::boot();

        static::saving(function (Skill $skill) {
            // Auto-derive level from proficiency if level not explicitly set
            if ($skill->isDirty('proficiency') && !$skill->isDirty('level')) {
                $skill->level = static::proficiencyToLevel($skill->proficiency);
            }

            // Auto-derive proficiency midpoint from level if proficiency not explicitly set
            if ($skill->isDirty('level') && !$skill->isDirty('proficiency')) {
                [$min, $max] = static::LEVEL_PROFICIENCY_MAP[$skill->level] ?? [50, 60];
                $skill->proficiency = (int) round(($min + $max) / 2);
            }
        });
    }

    // ---------------------------------------------------------------------------
    // Accessors
    // ---------------------------------------------------------------------------

    public function getIconFullUrlAttribute(): ?string
    {
        if (!$this->icon_url) {
            return null;
        }

        if (str_starts_with($this->icon_url, 'http://') || str_starts_with($this->icon_url, 'https://')) {
            return $this->icon_url;
        }

        if ($this->icon_type === 'upload') {
            return Storage::disk('public')->url($this->icon_url);
        }

        return $this->icon_url;
    }

    // ---------------------------------------------------------------------------
    // Scopes
    // ---------------------------------------------------------------------------

    public function scopeVisible($query)
    {
        return $query->where('is_visible', true);
    }

    public function scopeByCategory($query, string $category)
    {
        return $query->where('category', $category);
    }

    public function scopeOrdered($query)
    {
        return $query->orderBy('sort_order')->orderBy('name');
    }

    // ---------------------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------------------

    public static function proficiencyToLevel(int $proficiency): string
    {
        foreach (static::LEVEL_PROFICIENCY_MAP as $level => [$min, $max]) {
            if ($proficiency >= $min && $proficiency <= $max) {
                return $level;
            }
        }

        return 'intermediate';
    }
}
