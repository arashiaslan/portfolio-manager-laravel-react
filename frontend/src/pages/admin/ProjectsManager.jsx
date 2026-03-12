import { useState, useRef, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import {
  FolderKanban,
  Plus,
  Search,
  Filter,
  Star,
  StarOff,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  X,
  Upload,
  Image as ImageIcon,
  ExternalLink,
  Github,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Save,
  Globe,
  Tag,
  Layers,
} from "lucide-react";
import { useProjects, useAdminProjectCategories } from "../../hooks/useApi";
import {
  useCreateProject,
  useUpdateProject,
  useDeleteProject,
  useToggleFeatured,
  useToggleProjectStatus,
  useDeleteProjectImage,
} from "../../hooks/useMutations";

// ---------------------------------------------------------------------------
// Zod schema
// ---------------------------------------------------------------------------
const projectSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().min(1, "Description is required"),
  long_description: z.string().optional().or(z.literal("")),
  category: z.string().max(100).optional().or(z.literal("")),
  demo_url: z
    .string()
    .url("Must be a valid URL")
    .max(255)
    .optional()
    .or(z.literal("")),
  github_url: z
    .string()
    .url("Must be a valid URL")
    .max(255)
    .optional()
    .or(z.literal("")),
  is_featured: z.boolean().optional(),
  status: z.enum(["published", "draft"]).optional(),
});

// ---------------------------------------------------------------------------
// Tech Tag Input
// ---------------------------------------------------------------------------
function TechTagInput({ value = [], onChange }) {
  const [input, setInput] = useState("");

  const addTag = (tag) => {
    const trimmed = tag.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
    }
    setInput("");
  };

  const removeTag = (tag) => onChange(value.filter((t) => t !== tag));

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(input);
    } else if (e.key === "Backspace" && !input && value.length > 0) {
      removeTag(value[value.length - 1]);
    }
  };

  return (
    <div
      className="min-h-[42px] flex flex-wrap gap-1.5 p-2 border border-gray-300 rounded-lg bg-white focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-colors cursor-text"
      onClick={(e) => e.currentTarget.querySelector("input")?.focus()}
    >
      {value.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs font-medium rounded-md"
        >
          {tag}
          <button
            type="button"
            onClick={() => removeTag(tag)}
            className="text-indigo-400 hover:text-indigo-700"
          >
            <X size={10} />
          </button>
        </span>
      ))}
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => input.trim() && addTag(input)}
        placeholder={
          value.length === 0 ? "Type and press Enter to add techs…" : ""
        }
        className="flex-1 min-w-[120px] text-sm outline-none bg-transparent placeholder-gray-400 py-0.5"
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Image Upload Preview
// ---------------------------------------------------------------------------
function ImageUploadZone({ onFiles }) {
  const inputRef = useRef(null);
  const [previews, setPreviews] = useState([]);

  const handleFiles = (files) => {
    const valid = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!valid.length) return;
    const newPreviews = valid.map((f) => ({
      file: f,
      url: URL.createObjectURL(f),
    }));
    setPreviews((prev) => [...prev, ...newPreviews]);
    onFiles(valid);
  };

  const removePreview = (index) => {
    setPreviews((prev) => {
      const next = [...prev];
      URL.revokeObjectURL(next[index].url);
      next.splice(index, 1);
      return next;
    });
  };

  return (
    <div className="space-y-3">
      {previews.length > 0 && (
        <div className="grid grid-cols-4 gap-2">
          {previews.map((p, i) => (
            <div
              key={i}
              className="relative aspect-square rounded-lg overflow-hidden group border border-gray-200"
            >
              <img src={p.url} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removePreview(i)}
                className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={10} />
              </button>
            </div>
          ))}
        </div>
      )}
      <div
        onClick={() => inputRef.current?.click()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        onDragOver={(e) => e.preventDefault()}
        className="border-2 border-dashed border-gray-200 hover:border-indigo-300 rounded-xl p-4 cursor-pointer flex items-center gap-3 transition-colors group"
      >
        <div className="w-9 h-9 rounded-lg bg-gray-50 group-hover:bg-indigo-50 flex items-center justify-center transition-colors flex-shrink-0">
          <Upload
            size={16}
            className="text-gray-400 group-hover:text-indigo-500 transition-colors"
          />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-700">
            Click or drag images here
          </p>
          <p className="text-xs text-gray-400">
            PNG, JPG, WebP — max 4 MB each
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Thumbnail Upload
// ---------------------------------------------------------------------------
function ThumbnailUpload({ currentUrl, onSelect, onRemove }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(null);

  const handleFile = (file) => {
    if (!file?.type.startsWith("image/")) {
      toast.error("Please select a valid image.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error("Thumbnail must not exceed 4 MB.");
      return;
    }
    setPreview(URL.createObjectURL(file));
    onSelect(file);
  };

  const displayUrl = preview || currentUrl;

  return (
    <div className="flex items-start gap-4">
      <div className="relative flex-shrink-0 w-24 h-20 rounded-xl overflow-hidden border-2 border-gray-200 bg-gray-50">
        {displayUrl ? (
          <>
            <img
              src={displayUrl}
              alt="Thumbnail"
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => {
                setPreview(null);
                onRemove();
              }}
              className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
            >
              <X size={16} className="text-white" />
            </button>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon size={24} className="text-gray-300" />
          </div>
        )}
      </div>
      <div
        onClick={() => inputRef.current?.click()}
        onDrop={(e) => {
          e.preventDefault();
          handleFile(e.dataTransfer.files?.[0]);
        }}
        onDragOver={(e) => e.preventDefault()}
        className="flex-1 border-2 border-dashed border-gray-200 hover:border-indigo-300 rounded-xl p-3 cursor-pointer flex items-center gap-2 transition-colors group"
      >
        <Upload
          size={14}
          className="text-gray-400 group-hover:text-indigo-500 flex-shrink-0"
        />
        <div>
          <p className="text-sm font-medium text-gray-700">
            {currentUrl ? "Replace thumbnail" : "Upload thumbnail"}
          </p>
          <p className="text-xs text-gray-400">PNG, JPG, WebP — max 4 MB</p>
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
// Delete Confirm Dialog
// ---------------------------------------------------------------------------
function ConfirmDialog({ open, title, message, onConfirm, onCancel, loading }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-slide-up">
        <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
          <Trash2 size={20} className="text-red-500" />
        </div>
        <h3 className="text-base font-bold text-gray-900 text-center mb-1">
          {title}
        </h3>
        <p className="text-sm text-gray-500 text-center mb-6">{message}</p>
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
            className="btn btn-danger flex-1"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Trash2 size={14} />
            )}
            {loading ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Project Form Modal/Slide-over
// ---------------------------------------------------------------------------
function ProjectFormModal({ open, onClose, editProject }) {
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const deleteImage = useDeleteProjectImage();

  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [removeThumbnail, setRemoveThumbnail] = useState(false);
  const [newImages, setNewImages] = useState([]);
  const [removeImageIds, setRemoveImageIds] = useState([]);

  const isEditing = Boolean(editProject);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: "",
      description: "",
      long_description: "",
      category: "",
      demo_url: "",
      github_url: "",
      is_featured: false,
      status: "published",
    },
  });

  useEffect(() => {
    if (editProject) {
      reset({
        title: editProject.title || "",
        description: editProject.description || "",
        long_description: editProject.long_description || "",
        category: editProject.category || "",
        demo_url: editProject.demo_url || "",
        github_url: editProject.github_url || "",
        is_featured: editProject.is_featured ?? false,
        status: editProject.status || "published",
      });
    } else {
      reset({
        title: "",
        description: "",
        long_description: "",
        category: "",
        demo_url: "",
        github_url: "",
        is_featured: false,
        status: "published",
      });
    }
    setThumbnailFile(null);
    setRemoveThumbnail(false);
    setNewImages([]);
    setRemoveImageIds([]);
  }, [editProject, open, reset]);

  const onSubmit = async (values) => {
    const payload = {
      ...values,
      is_featured: values.is_featured ? "1" : "0",
    };

    if (thumbnailFile) payload.thumbnail = thumbnailFile;
    if (removeThumbnail) payload.remove_thumbnail = "1";
    if (newImages.length > 0) payload.images = newImages;
    if (removeImageIds.length > 0)
      payload.remove_images = JSON.stringify(removeImageIds);

    try {
      if (isEditing) {
        await updateProject.mutateAsync({ id: editProject.id, data: payload });
        toast.success("Project updated successfully!");
      } else {
        await createProject.mutateAsync(payload);
        toast.success("Project created successfully!");
      }
      onClose();
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to save project.";
      toast.error(msg);
    }
  };

  const handleRemoveExistingImage = (imageId) => {
    setRemoveImageIds((prev) => [...prev, imageId]);
  };

  if (!open) return null;

  const existingImages = (editProject?.images ?? []).filter(
    (img) => !removeImageIds.includes(img.id),
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white h-full w-full max-w-xl shadow-2xl flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
              <FolderKanban size={15} className="text-indigo-600" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                {isEditing ? "Edit Project" : "New Project"}
              </h2>
              <p className="text-xs text-gray-400">
                {isEditing ? "Update project details" : "Add to your portfolio"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex-1 overflow-y-auto"
        >
          <div className="p-6 space-y-5">
            {/* Title */}
            <div>
              <label className="form-label">Title *</label>
              <input
                type="text"
                placeholder="My Awesome Project"
                {...register("title")}
                className={`form-input ${errors.title ? "border-red-400" : ""}`}
              />
              {errors.title && (
                <p className="form-error flex items-center gap-1 mt-1">
                  <AlertCircle size={11} />
                  {errors.title.message}
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="form-label">Short Description *</label>
              <textarea
                rows={3}
                placeholder="A brief overview of the project..."
                {...register("description")}
                className={`form-textarea ${errors.description ? "border-red-400" : ""}`}
              />
              {errors.description && (
                <p className="form-error flex items-center gap-1 mt-1">
                  <AlertCircle size={11} />
                  {errors.description.message}
                </p>
              )}
            </div>

            {/* Long Description */}
            <div>
              <label className="form-label">Detailed Description</label>
              <textarea
                rows={5}
                placeholder="In-depth description with challenges, solutions, and outcomes..."
                {...register("long_description")}
                className="form-textarea"
              />
            </div>

            {/* Category */}
            <div>
              <label className="form-label">Category</label>
              <input
                type="text"
                placeholder="e.g. Web App, SaaS, Mobile, AI/ML..."
                {...register("category")}
                className="form-input"
              />
            </div>

            {/* Tech Stack */}
            <div>
              <label className="form-label">Tech Stack</label>
              <Controller
                name="tech_stack"
                control={control}
                defaultValue={editProject?.tech_stack ?? []}
                render={({ field }) => (
                  <TechTagInput
                    value={field.value ?? []}
                    onChange={field.onChange}
                  />
                )}
              />
              <p className="form-hint">
                Press Enter or comma to add each technology
              </p>
            </div>

            {/* URLs */}
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="form-label">Live Demo URL</label>
                <div className="relative">
                  <Globe
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="url"
                    placeholder="https://demo.example.com"
                    {...register("demo_url")}
                    className={`form-input pl-9 ${errors.demo_url ? "border-red-400" : ""}`}
                  />
                </div>
                {errors.demo_url && (
                  <p className="form-error flex items-center gap-1 mt-1">
                    <AlertCircle size={11} />
                    {errors.demo_url.message}
                  </p>
                )}
              </div>
              <div>
                <label className="form-label">GitHub Repository URL</label>
                <div className="relative">
                  <Github
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="url"
                    placeholder="https://github.com/username/repo"
                    {...register("github_url")}
                    className={`form-input pl-9 ${errors.github_url ? "border-red-400" : ""}`}
                  />
                </div>
                {errors.github_url && (
                  <p className="form-error flex items-center gap-1 mt-1">
                    <AlertCircle size={11} />
                    {errors.github_url.message}
                  </p>
                )}
              </div>
            </div>

            {/* Thumbnail */}
            <div>
              <label className="form-label">Thumbnail Image</label>
              <ThumbnailUpload
                currentUrl={editProject?.thumbnail_url}
                onSelect={setThumbnailFile}
                onRemove={() => {
                  setRemoveThumbnail(true);
                  setThumbnailFile(null);
                }}
              />
            </div>

            {/* Gallery Images */}
            <div>
              <label className="form-label">Gallery Screenshots</label>
              {existingImages.length > 0 && (
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {existingImages.map((img) => (
                    <div
                      key={img.id}
                      className="relative aspect-square rounded-lg overflow-hidden group border border-gray-200"
                    >
                      <img
                        src={img.image_url}
                        alt={img.caption || ""}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveExistingImage(img.id)}
                        className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 size={14} className="text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <ImageUploadZone
                onFiles={(files) => setNewImages((prev) => [...prev, ...files])}
              />
            </div>

            {/* Status & Featured */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Status</label>
                <select {...register("status")} className="form-select">
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <div className="flex flex-col justify-end pb-0.5">
                <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                  <Controller
                    name="is_featured"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="checkbox"
                        checked={field.value ?? false}
                        onChange={(e) => field.onChange(e.target.checked)}
                        className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                      />
                    )}
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      Featured
                    </p>
                    <p className="text-xs text-gray-400">Show on homepage</p>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 flex-shrink-0">
          <button type="button" onClick={onClose} className="btn btn-outline">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit(onSubmit)}
            disabled={
              isSubmitting || createProject.isPending || updateProject.isPending
            }
            className="btn btn-primary"
          >
            {isSubmitting ||
            createProject.isPending ||
            updateProject.isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />{" "}
                Saving…
              </>
            ) : (
              <>
                <Save size={14} />{" "}
                {isEditing ? "Update Project" : "Create Project"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Project Card
// ---------------------------------------------------------------------------
function ProjectCard({ project, onEdit, onDelete }) {
  const toggleFeatured = useToggleFeatured();
  const toggleStatus = useToggleProjectStatus();

  return (
    <div className="card hover:shadow-md transition-all duration-200 group">
      {/* Thumbnail */}
      <div className="relative h-44 bg-gradient-to-br from-indigo-50 to-violet-50 overflow-hidden">
        {project.thumbnail_url ? (
          <img
            src={project.thumbnail_url}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <FolderKanban size={40} className="text-indigo-200" />
          </div>
        )}

        {/* Overlay badges */}
        <div className="absolute top-2 left-2 flex gap-1.5">
          <span
            className={`badge text-[10px] ${project.status === "published" ? "bg-green-500 text-white" : "bg-gray-500 text-white"}`}
          >
            {project.status}
          </span>
          {project.is_featured && (
            <span className="badge bg-amber-400 text-white text-[10px]">
              <Star size={9} fill="currentColor" /> Featured
            </span>
          )}
        </div>

        {/* Quick actions overlay */}
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {project.demo_url && (
            <a
              href={project.demo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-7 h-7 bg-white/90 hover:bg-white rounded-lg flex items-center justify-center text-gray-600 shadow-sm transition-all"
              title="View demo"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink size={12} />
            </a>
          )}
          {project.github_url && (
            <a
              href={project.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-7 h-7 bg-white/90 hover:bg-white rounded-lg flex items-center justify-center text-gray-600 shadow-sm transition-all"
              title="View on GitHub"
              onClick={(e) => e.stopPropagation()}
            >
              <Github size={12} />
            </a>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="text-sm font-bold text-gray-900 line-clamp-1">
            {project.title}
          </h3>
          {project.category && (
            <span className="badge-gray text-[10px] flex-shrink-0">
              {project.category}
            </span>
          )}
        </div>

        <p className="text-xs text-gray-500 line-clamp-2 mb-3">
          {project.description}
        </p>

        {/* Tech stack */}
        {project.tech_stack?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {project.tech_stack.slice(0, 4).map((tech) => (
              <span key={tech} className="tech-pill">
                {tech}
              </span>
            ))}
            {project.tech_stack.length > 4 && (
              <span className="tech-pill text-gray-400">
                +{project.tech_stack.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Images count */}
        {project.images_count > 0 && (
          <p className="text-[11px] text-gray-400 mb-3 flex items-center gap-1">
            <ImageIcon size={10} />
            {project.images_count} screenshot
            {project.images_count > 1 ? "s" : ""}
          </p>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
          <button
            onClick={() =>
              toggleFeatured.mutate(project.id, {
                onSuccess: () =>
                  toast.success(
                    project.is_featured
                      ? "Removed from featured."
                      : "Marked as featured!",
                  ),
                onError: () => toast.error("Failed to update."),
              })
            }
            disabled={toggleFeatured.isPending}
            className={`flex-1 btn btn-sm ${project.is_featured ? "bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-200" : "btn-ghost border border-gray-200"}`}
            title={project.is_featured ? "Unfeature" : "Feature"}
          >
            {project.is_featured ? <StarOff size={12} /> : <Star size={12} />}
            {project.is_featured ? "Unfeature" : "Feature"}
          </button>

          <button
            onClick={() =>
              toggleStatus.mutate(project.id, {
                onSuccess: () => toast.success("Status updated."),
                onError: () => toast.error("Failed to update."),
              })
            }
            disabled={toggleStatus.isPending}
            className="btn btn-ghost btn-sm border border-gray-200"
            title={project.status === "published" ? "Set to Draft" : "Publish"}
          >
            {project.status === "published" ? (
              <EyeOff size={12} />
            ) : (
              <Eye size={12} />
            )}
          </button>

          <button
            onClick={() => onEdit(project)}
            className="btn btn-ghost btn-sm border border-gray-200"
            title="Edit"
          >
            <Pencil size={12} />
          </button>

          <button
            onClick={() => onDelete(project)}
            className="btn btn-ghost btn-sm border border-gray-200 text-red-400 hover:text-red-600 hover:bg-red-50 hover:border-red-200"
            title="Delete"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ProjectsManager page
// ---------------------------------------------------------------------------
export default function ProjectsManager() {
  const [formOpen, setFormOpen] = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [featuredFilter, setFeaturedFilter] = useState("");

  const params = {
    page,
    per_page: 12,
    search: search || undefined,
    category: categoryFilter || undefined,
    status: statusFilter || undefined,
    is_featured: featuredFilter !== "" ? featuredFilter : undefined,
    sort_by: "sort_order",
    sort_dir: "asc",
  };

  const { data, isLoading, isFetching } = useProjects(params);
  const { data: categoriesData } = useAdminProjectCategories();
  const deleteProject = useDeleteProject();

  const projects = data?.data ?? [];
  const meta = data?.meta ?? {};
  const categories = categoriesData?.data ?? [];

  const handleEdit = (project) => {
    setEditProject(project);
    setFormOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProject.mutateAsync(deleteTarget.id);
      toast.success("Project deleted.");
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete project.");
    }
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditProject(null);
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="page-header flex-wrap gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <FolderKanban size={22} className="text-indigo-600" />
            Projects Manager
          </h1>
          <p className="page-subtitle">
            {meta.total !== undefined
              ? `${meta.total} project${meta.total !== 1 ? "s" : ""}`
              : "Manage your portfolio projects"}
          </p>
        </div>
        <button
          onClick={() => {
            setEditProject(null);
            setFormOpen(true);
          }}
          className="btn btn-primary"
        >
          <Plus size={16} />
          Add Project
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search projects…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="form-input pl-9"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="form-select w-auto"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="form-select w-auto"
          >
            <option value="">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>

          <select
            value={featuredFilter}
            onChange={(e) => {
              setFeaturedFilter(e.target.value);
              setPage(1);
            }}
            className="form-select w-auto"
          >
            <option value="">All Projects</option>
            <option value="true">Featured Only</option>
            <option value="false">Not Featured</option>
          </select>

          {(search || categoryFilter || statusFilter || featuredFilter) && (
            <button
              onClick={() => {
                setSearch("");
                setCategoryFilter("");
                setStatusFilter("");
                setFeaturedFilter("");
                setPage(1);
              }}
              className="btn btn-ghost btn-sm text-gray-500"
            >
              <X size={14} />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-44 bg-gray-200" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-full" />
                <div className="h-3 bg-gray-100 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="card">
          <div className="empty-state py-20">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mb-4">
              <FolderKanban size={28} className="text-indigo-400" />
            </div>
            <p className="text-base font-semibold text-gray-700">
              No projects found
            </p>
            <p className="text-sm text-gray-400 mt-1 max-w-xs">
              {search || categoryFilter || statusFilter
                ? "Try adjusting your filters."
                : "Add your first project to showcase your work."}
            </p>
            {!search && !categoryFilter && !statusFilter && (
              <button
                onClick={() => {
                  setEditProject(null);
                  setFormOpen(true);
                }}
                className="btn btn-primary mt-4"
              >
                <Plus size={15} />
                Add First Project
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 ${isFetching ? "opacity-70 pointer-events-none" : ""}`}
        >
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onEdit={handleEdit}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {meta.last_page > 1 && (
        <div className="flex items-center justify-between px-1">
          <p className="text-sm text-gray-500">
            Showing {meta.from}–{meta.to} of {meta.total} projects
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || isFetching}
              className="btn btn-outline btn-sm"
            >
              <ChevronLeft size={14} />
              Prev
            </button>
            <span className="text-sm text-gray-600 font-medium px-2">
              {page} / {meta.last_page}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
              disabled={page >= meta.last_page || isFetching}
              className="btn btn-outline btn-sm"
            >
              Next
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Form Modal */}
      <ProjectFormModal
        open={formOpen}
        onClose={handleCloseForm}
        editProject={editProject}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteProject.isPending}
      />
    </div>
  );
}
