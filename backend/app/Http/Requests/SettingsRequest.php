<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // SEO
            "meta_title" => ["nullable", "string", "max:255"],
            "meta_description" => ["nullable", "string", "max:500"],
            "meta_keywords" => ["nullable", "string", "max:255"],
            "og_image" => ["nullable", "url", "max:500"],

            // Analytics
            "google_analytics_id" => ["nullable", "string", "max:50"],
            "google_tag_manager" => ["nullable", "string", "max:50"],

            // Appearance
            "color_theme" => [
                "nullable",
                "string",
                "in:indigo,violet,blue,cyan,teal,emerald,green,lime,yellow,amber,orange,rose,pink,red,slate,zinc,neutral,stone",
            ],
            "dark_mode_default" => ["nullable", "boolean"],
            "maintenance_mode" => ["nullable", "boolean"],

            // General
            "site_name" => ["nullable", "string", "max:255"],
            "site_tagline" => ["nullable", "string", "max:255"],
            "contact_email" => ["nullable", "email", "max:255"],
            "copyright_text" => ["nullable", "string", "max:255"],
        ];
    }

    public function messages(): array
    {
        return [
            "meta_title.max" => "Meta title must not exceed 255 characters.",
            "meta_description.max" =>
                "Meta description must not exceed 500 characters.",
            "meta_keywords.max" =>
                "Meta keywords must not exceed 255 characters.",
            "og_image.url" => "OG image must be a valid URL.",
            "og_image.max" => "OG image URL must not exceed 500 characters.",
            "google_analytics_id.max" =>
                "Google Analytics ID must not exceed 50 characters.",
            "google_tag_manager.max" =>
                "Google Tag Manager ID must not exceed 50 characters.",
            "color_theme.in" => "Selected color theme is not supported.",
            "site_name.max" => "Site name must not exceed 255 characters.",
            "site_tagline.max" =>
                "Site tagline must not exceed 255 characters.",
            "contact_email.email" =>
                "Contact email must be a valid email address.",
            "contact_email.max" =>
                "Contact email must not exceed 255 characters.",
            "copyright_text.max" =>
                "Copyright text must not exceed 255 characters.",
        ];
    }

    protected function prepareForValidation(): void
    {
        $booleanFields = ["dark_mode_default", "maintenance_mode"];

        $merges = [];

        foreach ($booleanFields as $field) {
            if ($this->has($field)) {
                $merges[$field] =
                    filter_var(
                        $this->input($field),
                        FILTER_VALIDATE_BOOLEAN,
                        FILTER_NULL_ON_FAILURE,
                    ) ?? false;
            }
        }

        if (!empty($merges)) {
            $this->merge($merges);
        }
    }
}
