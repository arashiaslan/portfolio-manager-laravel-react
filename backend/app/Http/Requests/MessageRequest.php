<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class MessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            "name" => ["required", "string", "min:2", "max:255"],
            "email" => ["required", "email", "max:255"],
            "subject" => ["nullable", "string", "max:255"],
            "body" => ["required", "string", "min:10", "max:5000"],
        ];
    }

    public function messages(): array
    {
        return [
            "name.required" => "Your name is required.",
            "name.min" => "Name must be at least 2 characters.",
            "name.max" => "Name must not exceed 255 characters.",
            "email.required" => "Your email address is required.",
            "email.email" => "Please provide a valid email address.",
            "email.max" => "Email must not exceed 255 characters.",
            "subject.max" => "Subject must not exceed 255 characters.",
            "body.required" => "Message body is required.",
            "body.min" => "Message must be at least 10 characters.",
            "body.max" => "Message must not exceed 5000 characters.",
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            "name" => strip_tags(trim($this->name ?? "")),
            "subject" => $this->subject
                ? strip_tags(trim($this->subject))
                : null,
        ]);
    }
}
