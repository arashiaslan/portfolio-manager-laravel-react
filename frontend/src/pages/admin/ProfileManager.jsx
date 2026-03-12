import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import {
  User,
  Upload,
  X,
  Download,
  FileText,
  Github,
  Linkedin,
  Twitter,
  Globe,
  Youtube,
  Instagram,
  Mail,
  Phone,
  MapPin,
  Save,
  Trash2,
  Eye,
  EyeOff,
  Lock,
  AlertCircle,
  Camera,
} from "lucide-react";
import { useProfile } from "../../hooks/useApi";
import {
  useUpdateProfile,
  useDeleteProfilePhoto,
  useDeleteProfileCv,
} from "../../hooks/useMutations";
import { useAuth } from "../../contexts/AuthContext";

// ---------------------------------------------------------------------------
// Validation schemas
// ---------------------------------------------------------------------------
const profileSchema = z.object({
  full_name: z.string().max(255).optional().or(z.literal("")),
  title: z.string().max(255).optional().or(z.literal("")),
  bio: z.string().optional().or(z.literal("")),
  short_description: z.string().max(500).optional().or(z.literal("")),
  email: z.string().email("Invalid email").max(255).optional().or(z.literal("")),
  phone: z.string().max(50).optional().or(z.literal("")),
  location: z.string().max(255).optional().or(z.literal("")),
  github_url: z.string().url("Must be a valid URL").max(255).optional().or(z.literal("")),
  linkedin_url: z.string().url("Must be a valid URL").max(255).optional().or(z.literal("")),
  twitter_url: z.string().url("Must be a valid URL").max(255).optional().or(z.literal("")),
  website_url: z.string().url("Must be a valid URL").max(255).optional().or(z.literal("")),
  youtube_url: z.string().url("Must be a valid URL").max(255).optional().or(z.literal("")),
  instagram_url: z.string().url("Must be a valid URL").max(255).optional().or(z.literal("")),
});

const passwordSchema = z
  .object({
    current_password: z.string().min(1, "Current password is required"),
    password: z.string().min(8, "New password must be at least 8 characters"),
    password_confirmation: z.string().min(1, "Please confirm your password"),
  })
  .refine((d) => d.password === d.password_confirmation, {
    message: "Passwords do not match",
    path: ["password_confirmation"],
  });

// ---------------------------------------------------------------------------
// Field component
// ---------------------------------------------------------------------------
function Field({ label, error, hint, children }) {
  return (
    <div>
      {label && <label className="form-label">{label}</label>}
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
// Section wrapper
// ---------------------------------------------------------------------------
function Section({ title, description, icon: Icon, children }) {
  return (
    <div className="card">
      <div className="card-header">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
            <Icon size={15} className="text-indigo-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{title}</p>
            {description && (
              <p className="text-xs text-gray-500 mt-0.5">{description}</p>
            )}
          </div>
        </div>
      </div>
      <div className="card-body space-y-5">{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Photo Upload
// ---------------------------------------------------------------------------
function PhotoUpload({ currentUrl, onSelect, onRemove, removing }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(null);

  const handleFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Photo must not exceed 2 MB.");
      return;
    }
    setPreview(URL.createObjectURL(file));
    onSelect(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const displayUrl = preview || currentUrl;

  return (
    <div className="flex items-start gap-6 flex-wrap">
      {/* Avatar preview */}
      <div className="relative flex-shrink-0">
        <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gradient-to-br from-indigo-100 to-violet-100 border-2 border-gray-200">
          {displayUrl ? (
            <img
              src={displayUrl}
              alt="Profile photo"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <User size={32} className="text-gray-300" />
            </div>
          )}
        </div>
        {displayUrl && (
          <button
            type="button"
            onClick={() => {
              setPreview(null);
              onRemove();
            }}
            disabled={removing}
            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-sm transition-colors disabled:opacity-50"
            title="Remove photo"
          >
            <X size={12} />
          </button>
        )}
      </div>

      {/* Drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        className="flex-1 min-w-[200px] border-2 border-dashed border-gray-200 hover:border-indigo-300 rounded-xl p-5 cursor-pointer flex flex-col items-center gap-2 text-center transition-colors group"
      >
        <div className="w-10 h-10 rounded-xl bg-gray-50 group-hover:bg-indigo-50 flex items-center justify-center transition-colors">
          <Camera size={18} className="text-gray-400 group-hover:text-indigo-500 transition-colors" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-700">
            Click or drag to upload photo
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            PNG, JPG, WebP — max 2 MB
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// CV Upload
// ---------------------------------------------------------------------------
function CvUpload({ currentUrl, onSelect, onRemove, removing }) {
  const inputRef = useRef(null);
  const [fileName, setFileName] = useState(null);

  const handleFile = (file) => {
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast.error("Only PDF files are accepted for CV.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("CV must not exceed 10 MB.");
      return;
    }
    setFileName(file.name);
    onSelect(file);
  };

  return (
    <div className="space-y-3">
      {/* Current CV */}
      {currentUrl && !fileName && (
        <div className="flex items-center gap-3 p-3 bg-indigo-50 border border-indigo-100 rounded-xl">
          <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0">
            <FileText size={16} className="text-red-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-800 truncate">CV / Resume</p>
            <p className="text-xs text-gray-500">PDF file uploaded</p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={currentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm"
            >
              <Download size={13} />
              Download
            </a>
            <button
              type="button"
              onClick={onRemove}
              disabled={removing}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 transition-all disabled:opacity-50"
              title="Remove CV"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      )}

      {/* New file selected */}
      {fileName && (
        <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-100 rounded-xl">
          <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
            <FileText size={16} className="text-green-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-800 truncate">{fileName}</p>
            <p className="text-xs text-green-600">Ready to upload</p>
          </div>
          <button
            type="button"
            onClick={() => setFileName(null)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Upload button */}
      <div
        onClick={() => inputRef.current?.click()}
        className="border-2 border-dashed border-gray-200 hover:border-indigo-300 rounded-xl p-4 cursor-pointer flex items-center gap-3 transition-colors group"
      >
        <div className="w-9 h-9 rounded-lg bg-gray-50 group-hover:bg-indigo-50 flex items-center justify-center transition-colors flex-shrink-0">
          <Upload size={16} className="text-gray-400 group-hover:text-indigo-500 transition-colors" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-700">
            {currentUrl ? "Replace CV / Resume" : "Upload CV / Resume"}
          </p>
          <p className="text-xs text-gray-400">PDF only — max 10 MB</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ProfileManager page
// ---------------------------------------------------------------------------
export default function ProfileManager() {
  const { data, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const deletePhoto = useDeleteProfilePhoto();
  const deleteCv = useDeleteProfileCv();
  const { changePassword } = useAuth();

  const [photoFile, setPhotoFile] = useState(null);
  const [cvFile, setCvFile] = useState(null);
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const profile = data?.data;

  // -------------------------------------------------------------------------
  // Profile form
  // -------------------------------------------------------------------------
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: "",
      title: "",
      bio: "",
      short_description: "",
      email: "",
      phone: "",
      location: "",
      github_url: "",
      linkedin_url: "",
      twitter_url: "",
      website_url: "",
      youtube_url: "",
      instagram_url: "",
    },
  });

  // Pre-fill form when data loads
  useEffect(() => {
    if (profile) {
      reset({
        full_name: profile.full_name || "",
        title: profile.title || "",
        bio: profile.bio || "",
        short_description: profile.short_description || "",
        email: profile.email || "",
        phone: profile.phone || "",
        location: profile.location || "",
        github_url: profile.github_url || "",
        linkedin_url: profile.linkedin_url || "",
        twitter_url: profile.twitter_url || "",
        website_url: profile.website_url || "",
        youtube_url: profile.youtube_url || "",
        instagram_url: profile.instagram_url || "",
      });
    }
  }, [profile, reset]);

  const onSubmitProfile = async (values) => {
    const payload = { ...values };
    if (photoFile) payload.photo = photoFile;
    if (cvFile) payload.cv_file = cvFile;

    try {
      await updateProfile.mutateAsync(payload);
      setPhotoFile(null);
      setCvFile(null);
      toast.success("Profile saved successfully!");
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to save profile.";
      toast.error(msg);
    }
  };

  // -------------------------------------------------------------------------
  // Password form
  // -------------------------------------------------------------------------
  const {
    register: registerPw,
    handleSubmit: handleSubmitPw,
    reset: resetPw,
    formState: { errors: pwErrors, isSubmitting: isSubmittingPw },
  } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      current_password: "",
      password: "",
      password_confirmation: "",
    },
  });

  const onSubmitPassword = async (values) => {
    const result = await changePassword(
      values.current_password,
      values.password,
      values.password_confirmation
    );
    if (result.success) {
      toast.success("Password changed successfully!");
      resetPw();
    } else {
      toast.error(result.message || "Failed to change password.");
    }
  };

  // -------------------------------------------------------------------------
  // Skeleton loader
  // -------------------------------------------------------------------------
  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="card p-6 space-y-4">
            <div className="h-5 bg-gray-200 rounded w-1/4" />
            <div className="grid grid-cols-2 gap-4">
              {[...Array(4)].map((_, j) => (
                <div key={j} className="space-y-2">
                  <div className="h-4 bg-gray-100 rounded w-1/3" />
                  <div className="h-9 bg-gray-100 rounded" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------
  return (
    <div className="space-y-6 max-w-3xl animate-slide-up">
      {/* Header */}
      <div>
        <h1 className="page-title flex items-center gap-2">
          <User size={22} className="text-indigo-600" />
          Profile Manager
        </h1>
        <p className="page-subtitle">
          Manage your personal information, social links, and resume.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmitProfile)} noValidate className="space-y-6">
        {/* ===================================================================
            Photo & CV
        =================================================================== */}
        <Section title="Profile Photo & CV" description="Your public photo and downloadable resume" icon={Camera}>
          <div>
            <p className="form-label mb-2">Profile Photo</p>
            <PhotoUpload
              currentUrl={profile?.photo_url}
              onSelect={setPhotoFile}
              onRemove={() => deletePhoto.mutate(undefined, {
                onSuccess: () => toast.success("Photo removed."),
                onError: () => toast.error("Failed to remove photo."),
              })}
              removing={deletePhoto.isPending}
            />
          </div>
          <div>
            <p className="form-label mb-2">CV / Resume (PDF)</p>
            <CvUpload
              currentUrl={profile?.cv_url}
              onSelect={setCvFile}
              onRemove={() => deleteCv.mutate(undefined, {
                onSuccess: () => toast.success("CV removed."),
                onError: () => toast.error("Failed to remove CV."),
              })}
              removing={deleteCv.isPending}
            />
          </div>
        </Section>

        {/* ===================================================================
            Personal Info
        =================================================================== */}
        <Section title="Personal Information" description="Your name, title, bio, and contact details" icon={User}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Full Name" error={errors.full_name?.message}>
              <input
                type="text"
                placeholder="Alex Johnson"
                {...register("full_name")}
                className={`form-input ${errors.full_name ? "border-red-400" : ""}`}
              />
            </Field>
            <Field label="Professional Title" error={errors.title?.message}>
              <input
                type="text"
                placeholder="Full Stack Developer"
                {...register("title")}
                className={`form-input ${errors.title ? "border-red-400" : ""}`}
              />
            </Field>
          </div>

          <Field label="Short Description" error={errors.short_description?.message} hint="Used in hero sections and meta descriptions (max 500 chars).">
            <input
              type="text"
              placeholder="Building digital experiences that matter..."
              {...register("short_description")}
              className={`form-input ${errors.short_description ? "border-red-400" : ""}`}
            />
          </Field>

          <Field label="Bio" error={errors.bio?.message} hint="Full biography shown on the About page.">
            <textarea
              rows={5}
              placeholder="Tell your story..."
              {...register("bio")}
              className={`form-textarea ${errors.bio ? "border-red-400" : ""}`}
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <Field label="Email" error={errors.email?.message}>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  placeholder="alex@example.com"
                  {...register("email")}
                  className={`form-input pl-9 ${errors.email ? "border-red-400" : ""}`}
                />
              </div>
            </Field>
            <Field label="Phone" error={errors.phone?.message}>
              <div className="relative">
                <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="+1 (555) 123-4567"
                  {...register("phone")}
                  className={`form-input pl-9 ${errors.phone ? "border-red-400" : ""}`}
                />
              </div>
            </Field>
            <Field label="Location" error={errors.location?.message}>
              <div className="relative">
                <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="San Francisco, CA"
                  {...register("location")}
                  className={`form-input pl-9 ${errors.location ? "border-red-400" : ""}`}
                />
              </div>
            </Field>
          </div>
        </Section>

        {/* ===================================================================
            Social Links
        =================================================================== */}
        <Section title="Social & Links" description="Your social media profiles and personal website" icon={Globe}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              { name: "github_url",    icon: Github,    label: "GitHub URL",    ph: "https://github.com/username" },
              { name: "linkedin_url",  icon: Linkedin,  label: "LinkedIn URL",  ph: "https://linkedin.com/in/username" },
              { name: "twitter_url",   icon: Twitter,   label: "Twitter/X URL", ph: "https://twitter.com/username" },
              { name: "website_url",   icon: Globe,     label: "Website URL",   ph: "https://yoursite.com" },
              { name: "youtube_url",   icon: Youtube,   label: "YouTube URL",   ph: "https://youtube.com/@username" },
              { name: "instagram_url", icon: Instagram, label: "Instagram URL", ph: "https://instagram.com/username" },
            ].map(({ name, icon: Icon, label, ph }) => (
              <Field key={name} label={label} error={errors[name]?.message}>
                <div className="relative">
                  <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="url"
                    placeholder={ph}
                    {...register(name)}
                    className={`form-input pl-9 ${errors[name] ? "border-red-400" : ""}`}
                  />
                </div>
              </Field>
            ))}
          </div>
        </Section>

        {/* Save button */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {isDirty && (
            <p className="text-xs text-amber-600 flex items-center gap-1">
              <AlertCircle size={12} />
              You have unsaved changes
            </p>
          )}
          <button
            type="submit"
            disabled={isSubmitting || updateProfile.isPending}
            className="btn btn-primary"
          >
            {isSubmitting || updateProfile.isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Save size={15} />
                Save Profile
              </>
            )}
          </button>
        </div>
      </form>

      {/* =====================================================================
          Change Password
      ===================================================================== */}
      <Section title="Change Password" description="Update your admin account password" icon={Lock}>
        <form onSubmit={handleSubmitPw(onSubmitPassword)} noValidate className="space-y-5">
          <Field label="Current Password" error={pwErrors.current_password?.message}>
            <div className="relative">
              <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showCurrentPw ? "text" : "password"}
                placeholder="••••••••"
                {...registerPw("current_password")}
                className={`form-input pl-9 pr-10 ${pwErrors.current_password ? "border-red-400" : ""}`}
              />
              <button
                type="button"
                onClick={() => setShowCurrentPw((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                tabIndex={-1}
              >
                {showCurrentPw ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="New Password" error={pwErrors.password?.message}>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showNewPw ? "text" : "password"}
                  placeholder="Min. 8 characters"
                  {...registerPw("password")}
                  className={`form-input pl-9 pr-10 ${pwErrors.password ? "border-red-400" : ""}`}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPw((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  tabIndex={-1}
                >
                  {showNewPw ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </Field>
            <Field label="Confirm New Password" error={pwErrors.password_confirmation?.message}>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showConfirmPw ? "text" : "password"}
                  placeholder="Re-enter new password"
                  {...registerPw("password_confirmation")}
                  className={`form-input pl-9 pr-10 ${pwErrors.password_confirmation ? "border-red-400" : ""}`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPw((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  tabIndex={-1}
                >
                  {showConfirmPw ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </Field>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmittingPw}
              className="btn btn-secondary"
            >
              {isSubmittingPw ? (
                <>
                  <div className="w-4 h-4 border-2 border-gray-400/30 border-t-gray-600 rounded-full animate-spin" />
                  Updating…
                </>
              ) : (
                <>
                  <Lock size={14} />
                  Update Password
                </>
              )}
            </button>
          </div>
        </form>
      </Section>
    </div>
  );
}
