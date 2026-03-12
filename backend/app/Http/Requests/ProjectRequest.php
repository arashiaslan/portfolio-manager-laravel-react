<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isUpdate = $this->isMethod('PUT') || $this->isMethod('PATCH');

        return [
            'title'            => [$isUpdate ? 'sometimes' : 'required', 'string', 'max:255'],
            'slug'             => ['nullable', 'string', 'max:255'],
            'description'      => [$isUpdate ? 'sometimes' : 'required', 'string'],
            'long_description' => ['nullable', 'string'],
            'tech_stack'       => ['nullable', 'array'],
            'tech_stack.*'     => ['string', 'max:100'],
            'category'         => ['nullable', 'string', 'max:100'],
            'demo_url'         => ['nullable', 'url', 'max:255'],
            'github_url'       => ['nullable', 'url', 'max:255'],
            'thumbnail'        => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp,gif', 'max:4096'],
            'is_featured'      => ['nullable', 'boolean'],
            'status'           => ['nullable', 'in:published,draft'],
            'sort_order'       => ['nullable', 'integer', 'min:0'],
            'images'           => ['nullable', 'array'],
            'images.*'         => ['image', 'mimes:jpeg,jpg,png,webp,gif', 'max:4096'],
            'remove_images'    => ['nullable', 'array'],
            'remove_images.*'  => ['integer'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required'       => 'Project title is required.',
            'title.max'            => 'Project title must not exceed 255 characters.',
            'description.required' => 'Project description is required.',
            'demo_url.url'         => 'Demo URL must be a valid URL.',
            'github_url.url'       => 'GitHub URL must be a valid URL.',
            'thumbnail.image'      => 'Thumbnail must be a valid image file.',
            'thumbnail.mimes'      => 'Thumbnail must be a JPEG, PNG, WebP, or GIF.',
            'thumbnail.max'        => 'Thumbnail must not exceed 4MB.',
            'status.in'            => 'Status must be either "published" or "draft".',
            'images.*.image'       => 'Each uploaded file must be a valid image.',
            'images.*.mimes'       => 'Each image must be a JPEG, PNG, WebP, or GIF.',
            'images.*.max'         => 'Each image must not exceed 4MB.',
        ];
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('is_featured')) {
            $this->merge([
                'is_featured' => filter_var($this->is_featured, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ?? false,
            ]);
        }

        if ($this->has('tech_stack') && is_string($this->tech_stack)) {
            $decoded = json_decode($this->tech_stack, true);
            if (is_array($decoded)) {
                $this->merge(['tech_stack' => $decoded]);
            }
        }

        if ($this->has('remove_images') && is_string($this->remove_images)) {
            $decoded = json_decode($this->remove_images, true);
            if (is_array($decoded)) {
                $this->merge(['remove_images' => $decoded]);
            }
        }
    }
}
