<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class Setting extends Model
{
    protected $fillable = [
        'key',
        'value',
        'type',
        'group',
        'label',
    ];

    // ---------------------------------------------------------------------------
    // Constants
    // ---------------------------------------------------------------------------

    const GROUPS = ['general', 'seo', 'appearance', 'analytics', 'social'];

    const TYPES = ['string', 'boolean', 'json', 'text', 'integer'];

    const DEFAULTS = [
        // SEO
        'meta_title'          => ['value' => '', 'type' => 'string',  'group' => 'seo',        'label' => 'Meta Title'],
        'meta_description'    => ['value' => '', 'type' => 'text',    'group' => 'seo',        'label' => 'Meta Description'],
        'meta_keywords'       => ['value' => '', 'type' => 'string',  'group' => 'seo',        'label' => 'Meta Keywords'],
        'og_image'            => ['value' => '', 'type' => 'string',  'group' => 'seo',        'label' => 'OG Image URL'],

        // Analytics
        'google_analytics_id' => ['value' => '', 'type' => 'string',  'group' => 'analytics',  'label' => 'Google Analytics Tracking ID'],
        'google_tag_manager'  => ['value' => '', 'type' => 'string',  'group' => 'analytics',  'label' => 'Google Tag Manager ID'],

        // Appearance
        'color_theme'         => ['value' => 'indigo', 'type' => 'string',  'group' => 'appearance', 'label' => 'Color Theme'],
        'dark_mode_default'   => ['value' => '0',      'type' => 'boolean', 'group' => 'appearance', 'label' => 'Default to Dark Mode'],
        'maintenance_mode'    => ['value' => '0',      'type' => 'boolean', 'group' => 'appearance', 'label' => 'Maintenance Mode'],

        // General
        'site_name'           => ['value' => 'My Portfolio', 'type' => 'string', 'group' => 'general', 'label' => 'Site Name'],
        'site_tagline'        => ['value' => '',              'type' => 'string', 'group' => 'general', 'label' => 'Site Tagline'],
        'contact_email'       => ['value' => '',              'type' => 'string', 'group' => 'general', 'label' => 'Contact Email'],
        'copyright_text'      => ['value' => '',              'type' => 'string', 'group' => 'general', 'label' => 'Copyright Text'],
    ];

    // ---------------------------------------------------------------------------
    // Static helpers
    // ---------------------------------------------------------------------------

    /**
     * Get a setting value by key, with optional default fallback.
     */
    public static function get(string $key, mixed $default = null): mixed
    {
        $setting = Cache::remember("setting:{$key}", 3600, function () use ($key) {
            return static::where('key', $key)->first();
        });

        if (!$setting) {
            // Check built-in defaults
            if (isset(static::DEFAULTS[$key])) {
                return static::castValue(
                    static::DEFAULTS[$key]['value'],
                    static::DEFAULTS[$key]['type']
                );
            }
            return $default;
        }

        return static::castValue($setting->value, $setting->type);
    }

    /**
     * Set (upsert) a setting value by key.
     */
    public static function set(string $key, mixed $value): static
    {
        $defaults = static::DEFAULTS[$key] ?? ['type' => 'string', 'group' => 'general', 'label' => null];

        $setting = static::updateOrCreate(
            ['key' => $key],
            [
                'value' => is_array($value) || is_object($value) ? json_encode($value) : (string) $value,
                'type'  => $defaults['type'],
                'group' => $defaults['group'],
                'label' => $defaults['label'],
            ]
        );

        Cache::forget("setting:{$key}");
        Cache::forget('settings:all');

        return $setting;
    }

    /**
     * Get all settings as a flat key => value array.
     */
    public static function allAsArray(): array
    {
        return Cache::remember('settings:all', 3600, function () {
            $rows    = static::all();
            $merged  = [];

            // Seed with defaults
            foreach (static::DEFAULTS as $key => $meta) {
                $merged[$key] = static::castValue($meta['value'], $meta['type']);
            }

            // Override with DB values
            foreach ($rows as $row) {
                $merged[$row->key] = static::castValue($row->value, $row->type);
            }

            return $merged;
        });
    }

    /**
     * Get all settings grouped by their group key.
     */
    public static function allGrouped(): array
    {
        $rows    = static::all()->keyBy('key');
        $grouped = [];

        foreach (static::DEFAULTS as $key => $meta) {
            $row   = $rows->get($key);
            $value = $row ? static::castValue($row->value, $row->type ?? $meta['type'])
                         : static::castValue($meta['value'], $meta['type']);

            $grouped[$meta['group']][$key] = [
                'key'   => $key,
                'value' => $value,
                'type'  => $meta['type'],
                'label' => $meta['label'],
            ];
        }

        return $grouped;
    }

    /**
     * Bust the full settings cache.
     */
    public static function clearCache(): void
    {
        Cache::forget('settings:all');

        foreach (array_keys(static::DEFAULTS) as $key) {
            Cache::forget("setting:{$key}");
        }
    }

    // ---------------------------------------------------------------------------
    // Internal helpers
    // ---------------------------------------------------------------------------

    protected static function castValue(mixed $value, string $type): mixed
    {
        return match ($type) {
            'boolean' => filter_var($value, FILTER_VALIDATE_BOOLEAN),
            'integer' => (int) $value,
            'json'    => is_string($value) ? json_decode($value, true) : $value,
            default   => (string) ($value ?? ''),
        };
    }
}
