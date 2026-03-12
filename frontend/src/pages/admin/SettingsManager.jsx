import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import {
  Settings,
  Globe,
  Search,
  Palette,
  BarChart2,
  Save,
  RotateCcw,
  AlertCircle,
  CheckCircle,
  Eye,
  Info,
  Loader2,
} from "lucide-react";
import { useSettingsFlat } from "../../hooks/useApi";
import { useUpdateSettings, useResetSettings } from "../../hooks/useMutations";

// ---------------------------------------------------------------------------
// Color theme options
// ---------------------------------------------------------------------------
const COLOR_THEMES = [
  { value: "indigo", label: "Indigo", hex: "#6366f1" },
  { value: "violet", label: "Violet", hex: "#8b5cf6" },
  { value: "blue", label: "Blue", hex: "#3b82f6" },
  { value: "cyan", label: "Cyan", hex: "#06b6d4" },
  { value: "teal", label: "Teal", hex: "#14b8a6" },
  { value: "emerald", label: "Emerald", hex: "#10b981" },
  { value: "green", label: "Green", hex: "#22c55e" },
  { value: "lime", label: "Lime", hex: "#84cc16" },
  { value: "amber", label: "Amber", hex: "#f59e0b" },
  { value: "orange", label: "Orange", hex: "#f97316" },
  { value: "rose", label: "Rose", hex: "#f43f5e" },
  { value: "pink", label: "Pink", hex: "#ec4899" },
  { value: "red", label: "Red", hex: "#ef4444" },
  { value: "slate", label: "Slate", hex: "#64748b" },
  { value: "zinc", label: "Zinc", hex: "#71717a" },
];

// ---------------------------------------------------------------------------
// Tabs configuration
// ---------------------------------------------------------------------------
const TABS = [
  {
    key: "general",
    label: "General",
    icon: Globe,
    description: "Site name, tagline, and contact info",
  },
  {
    key: "seo",
    label: "SEO",
    icon: Search,
    description: "Meta tags and social sharing",
  },
  {
    key: "appearance",
    label: "Appearance",
    icon: Palette,
    description: "Theme colors and display settings",
  },
  {
    key: "analytics",
    label: "Analytics",
    icon: BarChart2,
    description: "Google Analytics and Tag Manager",
  },
];

// ---------------------------------------------------------------------------
// Zod schemas per tab
// ---------------------------------------------------------------------------
const generalSchema = z.object({
  site_name: z.string().max(255).optional().or(z.literal("")),
  site_tagline: z.string().max(255).optional().or(z.literal("")),
  contact_email: z
    .string()
    .email("Must be a valid email")
    .max(255)
    .optional()
    .or(z.literal("")),
  copyright_text: z.string().max(255).optional().or(z.literal("")),
});

const seoSchema = z.object({
  meta_title: z.string().max(255).optional().or(z.literal("")),
  meta_description: z.string().max(500).optional().or(z.literal("")),
  meta_keywords: z.string().max(255).optional().or(z.literal("")),
  og_image: z
    .string()
    .url("Must be a valid URL")
    .max(500)
    .optional()
    .or(z.literal("")),
});

const appearanceSchema = z.object({
  color_theme: z.string().optional().or(z.literal("")),
  dark_mode_default: z.boolean().optional(),
  maintenance_mode: z.boolean().optional(),
});

const analyticsSchema = z.object({
  google_analytics_id: z.string().max(50).optional().or(z.literal("")),
  google_tag_manager: z.string().max(50).optional().or(z.literal("")),
});

// ---------------------------------------------------------------------------
// Reusable Field component
// ---------------------------------------------------------------------------
function Field({ label, error, hint, required, children }) {
  return (
    <div>
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {error && (
        <p className="form-error flex items-center gap-1 mt-1">
          <AlertCircle size={11} />
          {error}
        </p>
      )}
      {hint && !error && <p className="form-hint">{hint}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Toggle Switch component
// ---------------------------------------------------------------------------
function Toggle({ checked, onChange, label, description }) {
  return (
    <label className="flex items-center justify-between gap-4 p-4 rounded-xl border border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors">
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-800">{label}</p>
        {description && (
          <p className="text-xs text-gray-500 mt-0.5">{description}</p>
        )}
      </div>
      <div
        className={[
          "relative flex-shrink-0 w-11 h-6 rounded-full transition-colors duration-200",
          checked ? "bg-indigo-600" : "bg-gray-300",
        ].join(" ")}
        onClick={() => onChange(!checked)}
      >
        <div
          className={[
            "absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200",
            checked ? "translate-x-5" : "translate-x-0.5",
          ].join(" ")}
        />
      </div>
    </label>
  );
}

// ---------------------------------------------------------------------------
// Section wrapper
// ---------------------------------------------------------------------------
function Section({ title, description, icon: Icon, children }) {
  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Icon size={15} className="text-indigo-600" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
          {description && (
            <p className="text-xs text-gray-500 mt-0.5">{description}</p>
          )}
        </div>
      </div>
      <div className="space-y-4 pl-11">{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Character counter helper
// ---------------------------------------------------------------------------
function CharCounter({ value = "", max }) {
  const len = (value || "").length;
  const pct = len / max;
  return (
    <span
      className={[
        "text-xs font-medium",
        pct > 0.9
          ? "text-red-500"
          : pct > 0.75
            ? "text-amber-500"
            : "text-gray-400",
      ].join(" ")}
    >
      {len}/{max}
    </span>
  );
}

// ---------------------------------------------------------------------------
// General Tab
// ---------------------------------------------------------------------------
function GeneralTab({ settings, onSave, isSaving }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
    watch,
  } = useForm({
    resolver: zodResolver(generalSchema),
    defaultValues: {
      site_name: settings?.site_name ?? "",
      site_tagline: settings?.site_tagline ?? "",
      contact_email: settings?.contact_email ?? "",
      copyright_text: settings?.copyright_text ?? "",
    },
  });

  // Reset when settings load
  useEffect(() => {
    if (settings) {
      reset({
        site_name: settings.site_name ?? "",
        site_tagline: settings.site_tagline ?? "",
        contact_email: settings.contact_email ?? "",
        copyright_text: settings.copyright_text ?? "",
      });
    }
  }, [settings, reset]);

  const copyrightVal = watch("copyright_text");
  const year = new Date().getFullYear();

  return (
    <form onSubmit={handleSubmit(onSave)} noValidate className="space-y-8">
      <Section
        title="Site Identity"
        description="Basic information about your portfolio website"
        icon={Globe}
      >
        <Field
          label="Site Name"
          error={errors.site_name?.message}
          hint="Displayed in browser tabs and meta tags."
        >
          <input
            type="text"
            placeholder="Alex Johnson Portfolio"
            {...register("site_name")}
            className={`form-input ${errors.site_name ? "border-red-400" : ""}`}
          />
        </Field>

        <Field
          label="Site Tagline"
          error={errors.site_tagline?.message}
          hint="A short phrase describing what you do."
        >
          <input
            type="text"
            placeholder="Building Digital Experiences That Matter"
            {...register("site_tagline")}
            className="form-input"
          />
        </Field>
      </Section>

      <div className="border-t border-gray-100" />

      <Section
        title="Contact & Footer"
        description="Contact email and copyright information"
        icon={Info}
      >
        <Field
          label="Contact Email"
          error={errors.contact_email?.message}
          hint="Displayed in the contact section of your portfolio."
        >
          <input
            type="email"
            placeholder="hello@example.com"
            {...register("contact_email")}
            className={`form-input ${errors.contact_email ? "border-red-400" : ""}`}
          />
        </Field>

        <Field
          label="Copyright Text"
          error={errors.copyright_text?.message}
          hint={`Used in the site footer. Example: © ${year} Alex Johnson. All rights reserved.`}
        >
          <div className="relative">
            <input
              type="text"
              placeholder={`© ${year} Your Name. All rights reserved.`}
              {...register("copyright_text")}
              className="form-input pr-16"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2">
              <CharCounter value={copyrightVal} max={255} />
            </span>
          </div>
        </Field>
      </Section>

      <SaveBar isDirty={isDirty} isSaving={isSaving} />
    </form>
  );
}

// ---------------------------------------------------------------------------
// SEO Tab
// ---------------------------------------------------------------------------
function SeoTab({ settings, onSave, isSaving }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
    watch,
  } = useForm({
    resolver: zodResolver(seoSchema),
    defaultValues: {
      meta_title: settings?.meta_title ?? "",
      meta_description: settings?.meta_description ?? "",
      meta_keywords: settings?.meta_keywords ?? "",
      og_image: settings?.og_image ?? "",
    },
  });

  useEffect(() => {
    if (settings) {
      reset({
        meta_title: settings.meta_title ?? "",
        meta_description: settings.meta_description ?? "",
        meta_keywords: settings.meta_keywords ?? "",
        og_image: settings.og_image ?? "",
      });
    }
  }, [settings, reset]);

  const titleVal = watch("meta_title");
  const descriptionVal = watch("meta_description");
  const ogImage = watch("og_image");

  // ---------------------------------------------------------------------------
  // Google search preview
  // ---------------------------------------------------------------------------
  const previewTitle = titleVal || "Your Portfolio Title";
  const previewDesc =
    descriptionVal ||
    "Your portfolio description will appear here in Google search results.";
  const previewUrl = "https://yourportfolio.com";

  return (
    <form onSubmit={handleSubmit(onSave)} noValidate className="space-y-8">
      <Section
        title="Meta Tags"
        description="Control how your site appears in search engine results"
        icon={Search}
      >
        <Field
          label="Meta Title"
          error={errors.meta_title?.message}
          hint="Recommended: 50–60 characters. Appears as the page title in search results."
        >
          <div className="relative">
            <input
              type="text"
              placeholder="Alex Johnson — Full Stack Developer"
              {...register("meta_title")}
              className={`form-input pr-16 ${errors.meta_title ? "border-red-400" : ""}`}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2">
              <CharCounter value={titleVal} max={60} />
            </span>
          </div>
        </Field>

        <Field
          label="Meta Description"
          error={errors.meta_description?.message}
          hint="Recommended: 150–160 characters. Shown below the title in search results."
        >
          <div className="relative">
            <textarea
              rows={3}
              placeholder="Full Stack Developer specializing in React, Laravel, and cloud architecture. Building digital experiences that matter."
              {...register("meta_description")}
              className={`form-textarea pr-16 ${errors.meta_description ? "border-red-400" : ""}`}
            />
            <span className="absolute right-3 top-3">
              <CharCounter value={descriptionVal} max={160} />
            </span>
          </div>
        </Field>

        <Field
          label="Meta Keywords"
          error={errors.meta_keywords?.message}
          hint="Comma-separated keywords. Less important for modern SEO, but still useful."
        >
          <input
            type="text"
            placeholder="full stack developer, react, laravel, javascript, portfolio"
            {...register("meta_keywords")}
            className="form-input"
          />
        </Field>
      </Section>

      {/* Google Preview */}
      <Section
        title="Search Preview"
        description="How your site may appear in Google search results"
        icon={Eye}
      >
        <div className="bg-white border border-gray-200 rounded-xl p-5 max-w-xl">
          <p className="text-xs text-gray-400 mb-3 uppercase tracking-wider font-medium">
            Google Search Preview
          </p>
          <div className="space-y-1">
            <p className="text-xs text-green-700 flex items-center gap-1">
              <span className="w-4 h-4 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center">
                <Globe size={9} className="text-gray-500" />
              </span>
              {previewUrl}
            </p>
            <h4 className="text-blue-700 text-base font-medium hover:underline cursor-pointer leading-tight line-clamp-1">
              {previewTitle}
            </h4>
            <p className="text-gray-600 text-sm leading-relaxed line-clamp-2">
              {previewDesc}
            </p>
          </div>
        </div>
      </Section>

      <div className="border-t border-gray-100" />

      <Section
        title="Social Sharing (Open Graph)"
        description="Control how your site appears when shared on social media"
        icon={Globe}
      >
        <Field
          label="OG Image URL"
          error={errors.og_image?.message}
          hint="Recommended size: 1200×630px. Used when your site is shared on social media."
        >
          <input
            type="url"
            placeholder="https://yoursite.com/og-image.png"
            {...register("og_image")}
            className={`form-input ${errors.og_image ? "border-red-400" : ""}`}
          />
        </Field>

        {/* OG Image Preview */}
        {ogImage && !errors.og_image && (
          <div className="rounded-xl overflow-hidden border border-gray-200 max-w-xs">
            <img
              src={ogImage}
              alt="OG Image preview"
              className="w-full h-36 object-cover bg-gray-100"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
            <div className="p-3 bg-gray-50 border-t border-gray-200">
              <p className="text-xs text-gray-500 truncate">{ogImage}</p>
            </div>
          </div>
        )}

        <div className="alert-info text-xs">
          <Info size={14} className="flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium mb-0.5">Social Sharing Tips</p>
            <p>
              Make sure your OG image is hosted publicly and is at least
              1200×630px for best quality across all platforms (Facebook,
              Twitter, LinkedIn, etc.).
            </p>
          </div>
        </div>
      </Section>

      <SaveBar isDirty={isDirty} isSaving={isSaving} />
    </form>
  );
}

// ---------------------------------------------------------------------------
// Appearance Tab
// ---------------------------------------------------------------------------
function AppearanceTab({ settings, onSave, isSaving }) {
  const {
    handleSubmit,
    control,
    formState: { isDirty },
    reset,
    watch,
  } = useForm({
    resolver: zodResolver(appearanceSchema),
    defaultValues: {
      color_theme: settings?.color_theme ?? "indigo",
      dark_mode_default: Boolean(settings?.dark_mode_default),
      maintenance_mode: Boolean(settings?.maintenance_mode),
    },
  });

  useEffect(() => {
    if (settings) {
      reset({
        color_theme: settings.color_theme ?? "indigo",
        dark_mode_default: Boolean(settings?.dark_mode_default),
        maintenance_mode: Boolean(settings?.maintenance_mode),
      });
    }
  }, [settings, reset]);

  const selectedTheme = watch("color_theme");

  return (
    <form onSubmit={handleSubmit(onSave)} noValidate className="space-y-8">
      <Section
        title="Color Theme"
        description="Choose the primary accent color for your portfolio"
        icon={Palette}
      >
        <Controller
          name="color_theme"
          control={control}
          render={({ field }) => (
            <div className="space-y-4">
              {/* Color swatches grid */}
              <div className="grid grid-cols-5 sm:grid-cols-8 gap-3">
                {COLOR_THEMES.map((theme) => {
                  const isSelected = field.value === theme.value;
                  return (
                    <button
                      key={theme.value}
                      type="button"
                      onClick={() => field.onChange(theme.value)}
                      className={[
                        "group flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 transition-all",
                        isSelected
                          ? "border-gray-900 shadow-md"
                          : "border-transparent hover:border-gray-300 hover:bg-gray-50",
                      ].join(" ")}
                      title={theme.label}
                    >
                      <div
                        className="w-8 h-8 rounded-lg shadow-sm flex items-center justify-center"
                        style={{ backgroundColor: theme.hex }}
                      >
                        {isSelected && (
                          <CheckCircle size={16} className="text-white" />
                        )}
                      </div>
                      <span className="text-[10px] font-medium text-gray-600 truncate w-full text-center">
                        {theme.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected preview */}
              {selectedTheme && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-200">
                  <div
                    className="w-8 h-8 rounded-lg flex-shrink-0"
                    style={{
                      backgroundColor:
                        COLOR_THEMES.find((t) => t.value === selectedTheme)
                          ?.hex ?? "#6366f1",
                    }}
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {COLOR_THEMES.find((t) => t.value === selectedTheme)
                        ?.label ?? selectedTheme}{" "}
                      selected
                    </p>
                    <p className="text-xs text-gray-500">
                      This color will be used as the primary accent throughout
                      your portfolio.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        />
      </Section>

      <div className="border-t border-gray-100" />

      <Section
        title="Display Settings"
        description="Control the default display behavior of your site"
        icon={Eye}
      >
        <Controller
          name="dark_mode_default"
          control={control}
          render={({ field }) => (
            <Toggle
              checked={field.value ?? false}
              onChange={field.onChange}
              label="Default to Dark Mode"
              description="When enabled, visitors will see the dark theme by default on their first visit."
            />
          )}
        />

        <Controller
          name="maintenance_mode"
          control={control}
          render={({ field }) => (
            <Toggle
              checked={field.value ?? false}
              onChange={field.onChange}
              label="Maintenance Mode"
              description="When enabled, visitors will see a maintenance page instead of your portfolio."
            />
          )}
        />

        {watch("maintenance_mode") && (
          <div className="alert-warning text-xs">
            <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold mb-0.5">Maintenance Mode is Active</p>
              <p>
                Your portfolio will not be accessible to visitors until you
                disable maintenance mode. The admin panel will continue to work
                normally.
              </p>
            </div>
          </div>
        )}
      </Section>

      <SaveBar isDirty={isDirty} isSaving={isSaving} />
    </form>
  );
}

// ---------------------------------------------------------------------------
// Analytics Tab
// ---------------------------------------------------------------------------
function AnalyticsTab({ settings, onSave, isSaving }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
    watch,
  } = useForm({
    resolver: zodResolver(analyticsSchema),
    defaultValues: {
      google_analytics_id: settings?.google_analytics_id ?? "",
      google_tag_manager: settings?.google_tag_manager ?? "",
    },
  });

  useEffect(() => {
    if (settings) {
      reset({
        google_analytics_id: settings.google_analytics_id ?? "",
        google_tag_manager: settings.google_tag_manager ?? "",
      });
    }
  }, [settings, reset]);

  const gaId = watch("google_analytics_id");
  const gtmId = watch("google_tag_manager");

  const isGaConnected = Boolean(gaId?.trim());
  const isGtmConnected = Boolean(gtmId?.trim());

  return (
    <form onSubmit={handleSubmit(onSave)} noValidate className="space-y-8">
      <Section
        title="Google Analytics"
        description="Track visitor behavior and traffic sources with Google Analytics 4"
        icon={BarChart2}
      >
        {/* Status indicator */}
        <div
          className={[
            "flex items-center gap-3 p-3 rounded-xl border",
            isGaConnected
              ? "bg-green-50 border-green-200"
              : "bg-gray-50 border-gray-200",
          ].join(" ")}
        >
          <div
            className={[
              "w-2.5 h-2.5 rounded-full flex-shrink-0",
              isGaConnected ? "bg-green-500 animate-pulse" : "bg-gray-300",
            ].join(" ")}
          />
          <p
            className={[
              "text-xs font-medium",
              isGaConnected ? "text-green-700" : "text-gray-500",
            ].join(" ")}
          >
            {isGaConnected
              ? `Google Analytics connected (${gaId})`
              : "Google Analytics not configured"}
          </p>
        </div>

        <Field
          label="GA4 Measurement ID"
          error={errors.google_analytics_id?.message}
          hint="Format: G-XXXXXXXXXX — Found in Google Analytics Admin > Data Streams."
        >
          <input
            type="text"
            placeholder="G-XXXXXXXXXX"
            {...register("google_analytics_id")}
            className={`form-input font-mono ${errors.google_analytics_id ? "border-red-400" : ""}`}
          />
        </Field>

        {/* Instructions */}
        <div className="alert-info text-xs">
          <Info size={14} className="flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">
              How to find your GA4 Measurement ID:
            </p>
            <ol className="list-decimal list-inside space-y-0.5 text-gray-600">
              <li>Go to Google Analytics → Admin → Data Streams</li>
              <li>Select your web data stream</li>
              <li>Copy the Measurement ID (starts with G-)</li>
            </ol>
          </div>
        </div>
      </Section>

      <div className="border-t border-gray-100" />

      <Section
        title="Google Tag Manager"
        description="Manage all your marketing and analytics tags from one place"
        icon={BarChart2}
      >
        {/* Status indicator */}
        <div
          className={[
            "flex items-center gap-3 p-3 rounded-xl border",
            isGtmConnected
              ? "bg-green-50 border-green-200"
              : "bg-gray-50 border-gray-200",
          ].join(" ")}
        >
          <div
            className={[
              "w-2.5 h-2.5 rounded-full flex-shrink-0",
              isGtmConnected ? "bg-green-500 animate-pulse" : "bg-gray-300",
            ].join(" ")}
          />
          <p
            className={[
              "text-xs font-medium",
              isGtmConnected ? "text-green-700" : "text-gray-500",
            ].join(" ")}
          >
            {isGtmConnected
              ? `Google Tag Manager connected (${gtmId})`
              : "Google Tag Manager not configured"}
          </p>
        </div>

        <Field
          label="GTM Container ID"
          error={errors.google_tag_manager?.message}
          hint="Format: GTM-XXXXXXX — Found in Google Tag Manager under your container settings."
        >
          <input
            type="text"
            placeholder="GTM-XXXXXXX"
            {...register("google_tag_manager")}
            className={`form-input font-mono ${errors.google_tag_manager ? "border-red-400" : ""}`}
          />
        </Field>

        <div className="alert-info text-xs">
          <Info size={14} className="flex-shrink-0 mt-0.5" />
          <p>
            <span className="font-semibold">Tip: </span>
            If you use Google Tag Manager, you can manage Google Analytics (and
            other tags) through GTM instead of configuring both separately.
          </p>
        </div>
      </Section>

      <SaveBar isDirty={isDirty} isSaving={isSaving} />
    </form>
  );
}

// ---------------------------------------------------------------------------
// Save Bar (bottom of each tab)
// ---------------------------------------------------------------------------
function SaveBar({ isDirty, isSaving }) {
  return (
    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
      {isDirty ? (
        <p className="text-xs text-amber-600 flex items-center gap-1.5">
          <AlertCircle size={12} />
          You have unsaved changes
        </p>
      ) : (
        <p className="text-xs text-gray-400 flex items-center gap-1.5">
          <CheckCircle size={12} className="text-green-500" />
          All changes saved
        </p>
      )}

      <button
        type="submit"
        disabled={!isDirty || isSaving}
        className="btn btn-primary"
      >
        {isSaving ? (
          <>
            <Loader2 size={14} className="animate-spin" />
            Saving…
          </>
        ) : (
          <>
            <Save size={14} />
            Save Settings
          </>
        )}
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Reset Confirm Dialog
// ---------------------------------------------------------------------------
function ResetConfirmDialog({ open, onConfirm, onCancel, loading }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-slide-up">
        <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
          <RotateCcw size={20} className="text-amber-600" />
        </div>
        <h3 className="text-base font-bold text-gray-900 text-center mb-1">
          Reset All Settings
        </h3>
        <p className="text-sm text-gray-500 text-center mb-6">
          This will reset all settings to their default values. This action
          cannot be undone. Are you sure?
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={loading}
            className="btn btn-outline flex-1"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <RotateCcw size={14} />
            )}
            {loading ? "Resetting…" : "Reset Defaults"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SettingsManager page
// ---------------------------------------------------------------------------
export default function SettingsManager() {
  const [activeTab, setActiveTab] = useState("general");
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const { data, isLoading } = useSettingsFlat();
  const updateSettings = useUpdateSettings();
  const resetSettings = useResetSettings();

  const settings = data?.data ?? null;

  // ---------------------------------------------------------------------------
  // Unified save handler — each tab form calls this with its validated data
  // ---------------------------------------------------------------------------
  const handleSave = async (tabData) => {
    try {
      await updateSettings.mutateAsync(tabData);
      toast.success("Settings saved successfully!");
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to save settings.";
      toast.error(msg);
    }
  };

  // ---------------------------------------------------------------------------
  // Reset all settings
  // ---------------------------------------------------------------------------
  const handleReset = async () => {
    try {
      await resetSettings.mutateAsync(null);
      toast.success("All settings reset to defaults.");
      setResetDialogOpen(false);
    } catch {
      toast.error("Failed to reset settings.");
    }
  };

  // ---------------------------------------------------------------------------
  // Loading skeleton
  // ---------------------------------------------------------------------------
  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse max-w-3xl">
        <div className="h-8 bg-gray-200 rounded w-1/3" />
        <div className="card p-6 space-y-4">
          <div className="flex gap-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-10 bg-gray-200 rounded-lg w-28" />
            ))}
          </div>
          <div className="space-y-5 pt-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 bg-gray-100 rounded w-1/4" />
                <div className="h-10 bg-gray-100 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-6 max-w-3xl animate-slide-up">
      {/* Header */}
      <div className="page-header flex-wrap gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Settings size={22} className="text-gray-600" />
            Website Settings
          </h1>
          <p className="page-subtitle">
            Configure SEO, appearance, analytics, and general site settings
          </p>
        </div>

        <button
          onClick={() => setResetDialogOpen(true)}
          className="btn btn-outline btn-sm text-amber-600 border-amber-200 hover:bg-amber-50"
          title="Reset all settings to defaults"
        >
          <RotateCcw size={14} />
          Reset Defaults
        </button>
      </div>

      {/* Main Card */}
      <div className="card overflow-hidden">
        {/* Tab Bar */}
        <div className="flex border-b border-gray-200 overflow-x-auto scrollbar-hide">
          {TABS.map(({ key, label, icon: Icon, description }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={[
                "flex items-center gap-2 px-5 py-4 text-sm font-medium border-b-2 whitespace-nowrap transition-all flex-shrink-0",
                activeTab === key
                  ? "border-indigo-600 text-indigo-600 bg-indigo-50/50"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50",
              ].join(" ")}
              title={description}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === "general" && (
            <GeneralTab
              settings={settings}
              onSave={handleSave}
              isSaving={updateSettings.isPending}
            />
          )}
          {activeTab === "seo" && (
            <SeoTab
              settings={settings}
              onSave={handleSave}
              isSaving={updateSettings.isPending}
            />
          )}
          {activeTab === "appearance" && (
            <AppearanceTab
              settings={settings}
              onSave={handleSave}
              isSaving={updateSettings.isPending}
            />
          )}
          {activeTab === "analytics" && (
            <AnalyticsTab
              settings={settings}
              onSave={handleSave}
              isSaving={updateSettings.isPending}
            />
          )}
        </div>
      </div>

      {/* Info card */}
      <div className="alert-info text-xs">
        <Info size={14} className="flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold mb-0.5">Settings are cached</p>
          <p>
            Settings are cached for performance. Changes may take up to 1 minute
            to reflect on your public portfolio site. You can force a refresh by
            visiting the public site and doing a hard reload (Ctrl+Shift+R).
          </p>
        </div>
      </div>

      {/* Reset Confirm Dialog */}
      <ResetConfirmDialog
        open={resetDialogOpen}
        onConfirm={handleReset}
        onCancel={() => setResetDialogOpen(false)}
        loading={resetSettings.isPending}
      />
    </div>
  );
}
