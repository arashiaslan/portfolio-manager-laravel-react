<?php

namespace App\Http\Requests;

use App\Models\Skill;
use Illuminate\Foundation\Http\FormRequest;

class SkillRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isUpdate = $this->isMethod("PUT") || $this->isMethod("PATCH");

        return [
            "name" => [
                $isUpdate ? "sometimes" : "required",
                "string",
                "max:100",
            ],
            "category" => [
                "nullable",
                "string",
                "in:" . implode(",", Skill::CATEGORIES),
            ],
            "proficiency" => ["nullable", "integer", "min:0", "max:100"],
            "level" => [
                "nullable",
                "string",
                "in:" . implode(",", Skill::LEVELS),
            ],
            "icon_url" => ["nullable", "string", "max:500"],
            "icon_file" => [
                "nullable",
                "image",
                "mimes:jpeg,jpg,png,webp,gif,svg",
                "max:1024",
            ],
            "icon_type" => ["nullable", "string", "in:url,upload"],
            "color" => ["nullable", "string", "max:50"],
            "sort_order" => ["nullable", "integer", "min:0"],
            "is_visible" => ["nullable", "boolean"],
        ];
    }

    public function messages(): array
    {
        return [
            "name.required" => "Skill name is required.",
            "name.max" => "Skill name must not exceed 100 characters.",
            "category.in" =>
                "Category must be one of: " .
                implode(", ", Skill::CATEGORIES) .
                ".",
            "proficiency.integer" => "Proficiency must be a number.",
            "proficiency.min" => "Proficiency must be at least 0.",
            "proficiency.max" => "Proficiency must not exceed 100.",
            "level.in" =>
                "Level must be one of: " . implode(", ", Skill::LEVELS) . ".",
            "icon_file.image" => "Icon must be a valid image file.",
            "icon_file.mimes" => "Icon must be a JPEG, PNG, WebP, GIF, or SVG.",
            "icon_file.max" => "Icon file must not exceed 1MB.",
            "icon_type.in" => 'Icon type must be either "url" or "upload".',
            "sort_order.integer" => "Sort order must be a number.",
            "sort_order.min" => "Sort order must be at least 0.",
        ];
    }

    protected function prepareForValidation(): void
    {
        if ($this->has("is_visible")) {
            $this->merge([
                "is_visible" =>
                    filter_var(
                        $this->is_visible,
                        FILTER_VALIDATE_BOOLEAN,
                        FILTER_NULL_ON_FAILURE,
                    ) ?? true,
            ]);
        }

        // If an icon file is being uploaded, force icon_type to 'upload'
        if ($this->hasFile("icon_file")) {
            $this->merge(["icon_type" => "upload"]);
        }

        // If icon_url is provided without icon_type, default to 'url'
        if ($this->has("icon_url") && !$this->has("icon_type")) {
            $this->merge(["icon_type" => "url"]);
        }
    }
}
