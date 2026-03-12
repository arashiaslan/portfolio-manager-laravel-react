<?php

namespace App\Http\Requests;

use App\Models\Experience;
use Illuminate\Foundation\Http\FormRequest;

class ExperienceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isUpdate = $this->isMethod("PUT") || $this->isMethod("PATCH");

        return [
            "title" => [
                $isUpdate ? "sometimes" : "required",
                "string",
                "max:255",
            ],
            "organization" => [
                $isUpdate ? "sometimes" : "required",
                "string",
                "max:255",
            ],
            "location" => ["nullable", "string", "max:255"],
            "start_date" => [
                $isUpdate ? "sometimes" : "required",
                "date",
                "before_or_equal:today",
            ],
            "end_date" => ["nullable", "date", "after_or_equal:start_date"],
            "is_current" => ["nullable", "boolean"],
            "description" => ["nullable", "string"],
            "type" => [
                "nullable",
                "string",
                "in:" . implode(",", Experience::TYPES),
            ],
            "organization_url" => ["nullable", "url", "max:255"],
            "organization_logo" => [
                "nullable",
                "image",
                "mimes:jpeg,jpg,png,webp,gif,svg",
                "max:2048",
            ],
            "sort_order" => ["nullable", "integer", "min:0"],
        ];
    }

    public function messages(): array
    {
        return [
            "title.required" => "Position / job title is required.",
            "title.max" => "Title must not exceed 255 characters.",
            "organization.required" =>
                "Company or institution name is required.",
            "organization.max" =>
                "Organization name must not exceed 255 characters.",
            "start_date.required" => "Start date is required.",
            "start_date.date" => "Start date must be a valid date.",
            "start_date.before_or_equal" =>
                "Start date cannot be in the future.",
            "end_date.date" => "End date must be a valid date.",
            "end_date.after_or_equal" =>
                "End date must be on or after the start date.",
            "type.in" => 'Type must be either "work" or "education".',
            "organization_url.url" => "Organization URL must be a valid URL.",
            "organization_logo.image" => "Logo must be a valid image file.",
            "organization_logo.mimes" =>
                "Logo must be a JPEG, PNG, WebP, GIF, or SVG.",
            "organization_logo.max" => "Logo must not exceed 2MB.",
            "sort_order.integer" => "Sort order must be a number.",
            "sort_order.min" => "Sort order must be at least 0.",
        ];
    }

    protected function prepareForValidation(): void
    {
        if ($this->has("is_current")) {
            $this->merge([
                "is_current" =>
                    filter_var(
                        $this->is_current,
                        FILTER_VALIDATE_BOOLEAN,
                        FILTER_NULL_ON_FAILURE,
                    ) ?? false,
            ]);
        }

        // If marked as current, nullify end_date
        if ($this->is_current) {
            $this->merge(["end_date" => null]);
        }
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $isCurrent =
                filter_var(
                    $this->is_current,
                    FILTER_VALIDATE_BOOLEAN,
                    FILTER_NULL_ON_FAILURE,
                ) ?? false;

            if (!$isCurrent && empty($this->end_date)) {
                // end_date is only truly required when is_current is false on create
                // On update it may be omitted intentionally — so we just warn, not error
            }
        });
    }
}
