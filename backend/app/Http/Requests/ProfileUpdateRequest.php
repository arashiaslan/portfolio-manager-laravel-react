<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ProfileUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'full_name'         => ['nullable', 'string', 'max:255'],
            'title'             => ['nullable', 'string', 'max:255'],
            'bio'               => ['nullable', 'string'],
            'short_description' => ['nullable', 'string', 'max:500'],
            'email'             => ['nullable', 'email', 'max:255'],
            'phone'             => ['nullable', 'string', 'max:50'],
            'location'          => ['nullable', 'string', 'max:255'],
            'photo'             => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp,gif', 'max:2048'],
            'cv_file'           => ['nullable', 'file', 'mimes:pdf', 'max:10240'],
            'github_url'        => ['nullable', 'url', 'max:255'],
            'linkedin_url'      => ['nullable', 'url', 'max:255'],
            'twitter_url'       => ['nullable', 'url', 'max:255'],
            'website_url'       => ['nullable', 'url', 'max:255'],
            'youtube_url'       => ['nullable', 'url', 'max:255'],
            'instagram_url'     => ['nullable', 'url', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'photo.image'       => 'Profile photo must be a valid image file.',
            'photo.mimes'       => 'Profile photo must be a JPEG, PNG, WebP, or GIF.',
            'photo.max'         => 'Profile photo must not exceed 2MB.',
            'cv_file.mimes'     => 'CV must be a PDF file.',
            'cv_file.max'       => 'CV file must not exceed 10MB.',
            'github_url.url'    => 'GitHub URL must be a valid URL.',
            'linkedin_url.url'  => 'LinkedIn URL must be a valid URL.',
            'twitter_url.url'   => 'Twitter URL must be a valid URL.',
            'website_url.url'   => 'Website URL must be a valid URL.',
            'youtube_url.url'   => 'YouTube URL must be a valid URL.',
            'instagram_url.url' => 'Instagram URL must be a valid URL.',
        ];
    }
}
