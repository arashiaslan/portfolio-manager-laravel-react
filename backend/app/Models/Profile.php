<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class Profile extends Model
{
    protected $fillable = [
        'user_id',
        'full_name',
        'title',
        'bio',
        'short_description',
        'email',
        'phone',
        'location',
        'photo',
        'cv_file',
        'github_url',
        'linkedin_url',
        'twitter_url',
        'website_url',
        'youtube_url',
        'instagram_url',
    ];

    protected $appends = [
        'photo_url',
        'cv_url',
    ];

    protected $hidden = [
        'photo',
        'cv_file',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function getPhotoUrlAttribute(): ?string
    {
        if (!$this->photo) {
            return null;
        }

        if (str_starts_with($this->photo, 'http')) {
            return $this->photo;
        }

        return Storage::disk('public')->url($this->photo);
    }

    public function getCvUrlAttribute(): ?string
    {
        if (!$this->cv_file) {
            return null;
        }

        if (str_starts_with($this->cv_file, 'http')) {
            return $this->cv_file;
        }

        return Storage::disk('public')->url($this->cv_file);
    }
}
