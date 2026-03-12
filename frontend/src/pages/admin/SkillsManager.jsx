import { useState, useRef, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import {
  Zap,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  Eye,
  EyeOff,
  Upload,
  AlertCircle,
  Grid3x3,
  List,
  SlidersHorizontal,
} from "lucide-react";
import { useSkills, useSkillCategories } from "../../hooks/useApi";
import {
  useCreateSkill,
  useUpdateSkill,
  useDeleteSkill,
  useToggleSkillVisibility,
} from "../../hooks/useMutations";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const SKILL_LEVELS = [
  { value: "beginner", label: "Beginner", color: "bg-red-400" },
  { value: "elementary", label: "Elementary", color: "bg-orange-400" },
  { value: "intermediate", label: "Intermediate", color: "bg-yellow-400" },
  { value: "advanced", label: "Advanced", color: "bg-blue-400" },
  { value: "expert", label: "Expert", color: "bg-green-500" },
];

const SKILL_CATEGORIES = [
  { value: "frontend", label: "Frontend", color: "bg-blue-100 text-blue-700" },
  { value: "backend", label: "Backend", color: "bg-green-100 text-green-700" },
  {
    value: "database",
    label: "Database",
    color: "bg-amber-100 text-amber-700",
  },
  { value: "devops", label: "DevOps", color: "bg-purple-100 text-purple-700" },
  { value: "mobile", label: "Mobile", color: "bg-pink-100 text-pink-700" },
  { value: "tools", label: "Tools", color: "bg-gray-100 text-gray-700" },
  { value: "design", label: "Design", color: "bg-rose-100 text-rose-700" },
  { value: "other", label: "Other", color: "bg-slate-100 text-slate-700" },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function getProficiencyColor(value) {
  if (value >= 80) return "bg-green-500";
  if (value >= 60) return "bg-blue-500";
  if (value >= 40) return "bg-yellow-500";
  return "bg-red-400";
}

function getLevelInfo(level) {
  return SKILL_LEVELS.find((l) => l.value === level) ?? SKILL_LEVELS[2];
}

function getCategoryInfo(category) {
  return (
    SKILL_CATEGORIES.find((c) => c.value === category) ??
    SKILL_CATEGORIES[SKILL_CATEGORIES.length - 1]
  );
}

// ---------------------------------------------------------------------------
// Zod schema
// ---------------------------------------------------------------------------
const skillSchema = z.object({
  name: z.string().min(1, "Skill name is required").max(100),
  category: z.string().optional().or(z.literal("")),
  proficiency: z
    .number({ invalid_type_error: "Must be a number" })
    .min(0)
    .max(100)
    .optional(),
  level: z.string().optional().or(z.literal("")),
  icon_url: z.string().max(500).optional().or(z.literal("")),
  color: z.string().max(50).optional().or(z.literal("")),
  is_visible: z.boolean().optional(),
});

// ---------------------------------------------------------------------------
// Confirm Dialog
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
// Icon Upload
// ---------------------------------------------------------------------------
function IconUpload({ currentUrl, onSelect, onRemove }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(null);

  const handleFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }
    if (file.size > 1024 * 1024) {
      toast.error("Icon file must not exceed 1 MB.");
      return;
    }
    setPreview(URL.createObjectURL(file));
    onSelect(file);
  };

  const displayUrl = preview || currentUrl;

  return (
    <div className="flex items-center gap-3">
      {/* Preview */}
      <div className="w-12 h-12 rounded-xl border-2 border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
        {displayUrl ? (
          <img src={displayUrl} alt="Icon" className="w-8 h-8 object-contain" />
        ) : (
          <Zap size={20} className="text-gray-300" />
        )}
      </div>

      {/* Upload button */}
      <div
        onClick={() => inputRef.current?.click()}
        className="flex-1 border border-dashed border-gray-300 hover:border-indigo-400 rounded-lg px-3 py-2.5 cursor-pointer flex items-center gap-2 transition-colors group"
      >
        <Upload
          size={14}
          className="text-gray-400 group-hover:text-indigo-500 flex-shrink-0 transition-colors"
        />
        <p className="text-xs text-gray-500 group-hover:text-indigo-600 transition-colors">
          {displayUrl ? "Replace icon" : "Upload icon"}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,.svg"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>

      {/* Remove */}
      {displayUrl && (
        <button
          type="button"
          onClick={() => {
            setPreview(null);
            onRemove();
          }}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all flex-shrink-0"
          title="Remove icon"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Skill Form Modal (slide-over)
// ---------------------------------------------------------------------------
function SkillFormModal({ open, onClose, editSkill }) {
  const createSkill = useCreateSkill();
  const updateSkill = useUpdateSkill();

  const [iconFile, setIconFile] = useState(null);
  const [removeIcon, setRemoveIcon] = useState(false);

  const isEditing = Boolean(editSkill);

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(skillSchema),
    defaultValues: {
      name: "",
      category: "other",
      proficiency: 50,
      level: "intermediate",
      icon_url: "",
      color: "#6366f1",
      is_visible: true,
    },
  });

  const proficiency = watch("proficiency");

  // Sync level when proficiency changes
  const handleProficiencyChange = (val) => {
    const n = Math.max(0, Math.min(100, Number(val)));
    setValue("proficiency", n, { shouldDirty: true });

    if (n >= 81) setValue("level", "expert");
    else if (n >= 61) setValue("level", "advanced");
    else if (n >= 41) setValue("level", "intermediate");
    else if (n >= 21) setValue("level", "elementary");
    else setValue("level", "beginner");
  };

  // Sync proficiency when level changes
  const handleLevelChange = (val) => {
    setValue("level", val, { shouldDirty: true });
    const midpoints = {
      beginner: 10,
      elementary: 30,
      intermediate: 50,
      advanced: 70,
      expert: 90,
    };
    setValue("proficiency", midpoints[val] ?? 50, { shouldDirty: true });
  };

  useEffect(() => {
    if (open) {
      if (editSkill) {
        reset({
          name: editSkill.name || "",
          category: editSkill.category || "other",
          proficiency: editSkill.proficiency ?? 50,
          level: editSkill.level || "intermediate",
          icon_url: editSkill.icon_url || "",
          color: editSkill.color || "#6366f1",
          is_visible: editSkill.is_visible ?? true,
        });
      } else {
        reset({
          name: "",
          category: "other",
          proficiency: 50,
          level: "intermediate",
          icon_url: "",
          color: "#6366f1",
          is_visible: true,
        });
      }
      setIconFile(null);
      setRemoveIcon(false);
    }
  }, [editSkill, open, reset]);

  const onSubmit = async (values) => {
    const payload = { ...values };

    if (iconFile) {
      payload.icon_file = iconFile;
      payload.icon_type = "upload";
      delete payload.icon_url;
    } else if (removeIcon) {
      payload.remove_icon = "1";
    }

    try {
      if (isEditing) {
        await updateSkill.mutateAsync({ id: editSkill.id, data: payload });
        toast.success("Skill updated successfully!");
      } else {
        await createSkill.mutateAsync(payload);
        toast.success("Skill created successfully!");
      }
      onClose();
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to save skill.";
      toast.error(msg);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white h-full w-full max-w-md shadow-2xl flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
              <Zap size={15} className="text-violet-600" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                {isEditing ? "Edit Skill" : "Add Skill"}
              </h2>
              <p className="text-xs text-gray-400">
                {isEditing ? "Update skill details" : "Add to your skill set"}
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
            {/* Name */}
            <div>
              <label className="form-label">Skill Name *</label>
              <input
                type="text"
                placeholder="e.g. React, Laravel, Docker…"
                {...register("name")}
                className={`form-input ${errors.name ? "border-red-400" : ""}`}
              />
              {errors.name && (
                <p className="form-error flex items-center gap-1 mt-1">
                  <AlertCircle size={11} />
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Category */}
            <div>
              <label className="form-label">Category</label>
              <select {...register("category")} className="form-select">
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Proficiency Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="form-label mb-0">Proficiency</label>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-full text-white ${getProficiencyColor(proficiency ?? 50)}`}
                >
                  {proficiency ?? 50}%
                </span>
              </div>
              <Controller
                name="proficiency"
                control={control}
                render={({ field }) => (
                  <div className="space-y-2">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={field.value ?? 50}
                      onChange={(e) =>
                        handleProficiencyChange(Number(e.target.value))
                      }
                      className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer accent-indigo-600"
                    />
                    <div className="flex justify-between text-[10px] text-gray-400">
                      <span>0</span>
                      <span>25</span>
                      <span>50</span>
                      <span>75</span>
                      <span>100</span>
                    </div>
                  </div>
                )}
              />
            </div>

            {/* Level */}
            <div>
              <label className="form-label">Level</label>
              <Controller
                name="level"
                control={control}
                render={({ field }) => (
                  <div className="grid grid-cols-5 gap-1.5">
                    {SKILL_LEVELS.map((lvl) => (
                      <button
                        key={lvl.value}
                        type="button"
                        onClick={() => handleLevelChange(lvl.value)}
                        className={[
                          "py-1.5 px-1 rounded-lg text-xs font-medium border transition-all",
                          field.value === lvl.value
                            ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                            : "bg-white border-gray-200 text-gray-600 hover:border-indigo-300",
                        ].join(" ")}
                      >
                        {lvl.label}
                      </button>
                    ))}
                  </div>
                )}
              />
            </div>

            {/* Icon */}
            <div>
              <label className="form-label">Icon / Logo</label>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1.5">
                    External URL (e.g. devicons CDN)
                  </p>
                  <input
                    type="text"
                    placeholder="https://cdn.jsdelivr.net/gh/devicons/…"
                    {...register("icon_url")}
                    className="form-input text-xs"
                  />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1.5">
                    Or upload a file
                  </p>
                  <IconUpload
                    currentUrl={editSkill?.icon_full_url}
                    onSelect={setIconFile}
                    onRemove={() => {
                      setRemoveIcon(true);
                      setIconFile(null);
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Color */}
            <div>
              <label className="form-label">Brand Color</label>
              <div className="flex items-center gap-3">
                <Controller
                  name="color"
                  control={control}
                  render={({ field }) => (
                    <input
                      type="color"
                      value={field.value || "#6366f1"}
                      onChange={(e) => field.onChange(e.target.value)}
                      className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer p-0.5"
                    />
                  )}
                />
                <input
                  type="text"
                  placeholder="#6366f1"
                  {...register("color")}
                  className="form-input flex-1 font-mono text-sm"
                />
              </div>
            </div>

            {/* Visibility */}
            <div>
              <Controller
                name="is_visible"
                control={control}
                render={({ field }) => (
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors">
                    <div
                      className={[
                        "relative w-10 h-5 rounded-full transition-colors duration-200",
                        field.value ? "bg-indigo-600" : "bg-gray-300",
                      ].join(" ")}
                    >
                      <div
                        className={[
                          "absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200",
                          field.value ? "translate-x-5" : "translate-x-0.5",
                        ].join(" ")}
                      />
                      <input
                        type="checkbox"
                        checked={field.value ?? true}
                        onChange={(e) => field.onChange(e.target.checked)}
                        className="sr-only"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        Visible on public site
                      </p>
                      <p className="text-xs text-gray-400">
                        {field.value
                          ? "This skill is publicly visible"
                          : "This skill is hidden"}
                      </p>
                    </div>
                  </label>
                )}
              />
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
              isSubmitting || createSkill.isPending || updateSkill.isPending
            }
            className="btn btn-primary"
          >
            {isSubmitting || createSkill.isPending || updateSkill.isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Save size={14} />
                {isEditing ? "Update Skill" : "Add Skill"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Skill Card
// ---------------------------------------------------------------------------
function SkillCard({ skill, onEdit, onDelete }) {
  const toggleVisibility = useToggleSkillVisibility();
  const catInfo = getCategoryInfo(skill.category);
  const lvlInfo = getLevelInfo(skill.level);
  const profColor = getProficiencyColor(skill.proficiency ?? 0);

  return (
    <div
      className={[
        "card hover:shadow-md transition-all duration-200 group relative",
        !skill.is_visible ? "opacity-60" : "",
      ].join(" ")}
    >
      {/* Color accent bar */}
      <div
        className="h-1 w-full rounded-t-xl"
        style={{ backgroundColor: skill.color || "#6366f1" }}
      />

      <div className="p-4">
        {/* Icon + Name */}
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center flex-shrink-0">
            {skill.icon_full_url ? (
              <img
                src={skill.icon_full_url}
                alt={skill.name}
                className="w-7 h-7 object-contain"
              />
            ) : (
              <div
                className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                style={{ backgroundColor: skill.color || "#6366f1" }}
              >
                {skill.name?.[0]?.toUpperCase() ?? "S"}
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-900 truncate">
              {skill.name}
            </p>
            <span className={`badge text-[10px] mt-0.5 ${catInfo.color}`}>
              {catInfo.label}
            </span>
          </div>

          {/* Visibility badge */}
          {!skill.is_visible && (
            <span className="badge-gray text-[10px] flex-shrink-0">Hidden</span>
          )}
        </div>

        {/* Proficiency Bar */}
        <div className="mb-2">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-gray-500">Proficiency</span>
            <span className="text-xs font-bold text-gray-700">
              {skill.proficiency ?? 0}%
            </span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${profColor}`}
              style={{ width: `${skill.proficiency ?? 0}%` }}
            />
          </div>
        </div>

        {/* Level badge */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
          <span
            className={`badge text-[10px] font-semibold ${
              skill.level === "expert"
                ? "bg-green-100 text-green-700"
                : skill.level === "advanced"
                  ? "bg-blue-100 text-blue-700"
                  : skill.level === "intermediate"
                    ? "bg-yellow-100 text-yellow-700"
                    : skill.level === "elementary"
                      ? "bg-orange-100 text-orange-700"
                      : "bg-red-100 text-red-700"
            }`}
          >
            {lvlInfo.label}
          </span>

          {/* Actions */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() =>
                toggleVisibility.mutate(skill.id, {
                  onSuccess: () =>
                    toast.success(
                      skill.is_visible ? "Skill hidden." : "Skill visible.",
                    ),
                  onError: () => toast.error("Failed to update visibility."),
                })
              }
              disabled={toggleVisibility.isPending}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
              title={skill.is_visible ? "Hide skill" : "Show skill"}
            >
              {skill.is_visible ? <EyeOff size={13} /> : <Eye size={13} />}
            </button>

            <button
              onClick={() => onEdit(skill)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
              title="Edit"
            >
              <Pencil size={13} />
            </button>

            <button
              onClick={() => onDelete(skill)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
              title="Delete"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Skill Row (list view)
// ---------------------------------------------------------------------------
function SkillRow({ skill, onEdit, onDelete }) {
  const toggleVisibility = useToggleSkillVisibility();
  const catInfo = getCategoryInfo(skill.category);
  const profColor = getProficiencyColor(skill.proficiency ?? 0);

  return (
    <tr className="border-t border-gray-100 hover:bg-gray-50 transition-colors group">
      {/* Icon + Name */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center flex-shrink-0">
            {skill.icon_full_url ? (
              <img
                src={skill.icon_full_url}
                alt={skill.name}
                className="w-6 h-6 object-contain"
              />
            ) : (
              <div
                className="w-5 h-5 rounded-md flex items-center justify-center text-white text-[10px] font-bold"
                style={{ backgroundColor: skill.color || "#6366f1" }}
              >
                {skill.name?.[0]?.toUpperCase() ?? "S"}
              </div>
            )}
          </div>
          <p className="text-sm font-semibold text-gray-900">{skill.name}</p>
        </div>
      </td>

      {/* Category */}
      <td className="px-4 py-3">
        <span className={`badge text-[11px] ${catInfo.color}`}>
          {catInfo.label}
        </span>
      </td>

      {/* Proficiency */}
      <td className="px-4 py-3 min-w-[160px]">
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${profColor}`}
              style={{ width: `${skill.proficiency ?? 0}%` }}
            />
          </div>
          <span className="text-xs font-bold text-gray-600 w-8 text-right">
            {skill.proficiency ?? 0}%
          </span>
        </div>
      </td>

      {/* Level */}
      <td className="px-4 py-3">
        <span
          className={`badge text-[11px] capitalize ${
            skill.level === "expert"
              ? "bg-green-100 text-green-700"
              : skill.level === "advanced"
                ? "bg-blue-100 text-blue-700"
                : skill.level === "intermediate"
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-orange-100 text-orange-700"
          }`}
        >
          {skill.level}
        </span>
      </td>

      {/* Visible */}
      <td className="px-4 py-3">
        <span
          className={`badge text-[11px] ${skill.is_visible ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
        >
          {skill.is_visible ? "Visible" : "Hidden"}
        </span>
      </td>

      {/* Actions */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-1">
          <button
            onClick={() =>
              toggleVisibility.mutate(skill.id, {
                onSuccess: () =>
                  toast.success(
                    skill.is_visible ? "Skill hidden." : "Skill visible.",
                  ),
                onError: () => toast.error("Failed to update."),
              })
            }
            className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
            title={skill.is_visible ? "Hide" : "Show"}
          >
            {skill.is_visible ? <EyeOff size={13} /> : <Eye size={13} />}
          </button>

          <button
            onClick={() => onEdit(skill)}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
            title="Edit"
          >
            <Pencil size={13} />
          </button>

          <button
            onClick={() => onDelete(skill)}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
            title="Delete"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </td>
    </tr>
  );
}

// ---------------------------------------------------------------------------
// SkillsManager page
// ---------------------------------------------------------------------------
export default function SkillsManager() {
  const [formOpen, setFormOpen] = useState(false);
  const [editSkill, setEditSkill] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "list"

  const params = {
    all: true,
    search: search || undefined,
    category: categoryFilter || undefined,
    sort_by: "sort_order",
    sort_dir: "asc",
  };

  const { data, isLoading, isFetching } = useSkills(params);
  const { data: categoriesData } = useSkillCategories();
  const deleteSkill = useDeleteSkill();

  const skills = data?.data ?? [];
  const categories = categoriesData?.data ?? [];

  // Group skills by category for grid display
  const grouped = skills.reduce((acc, skill) => {
    const cat = skill.category || "other";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  const handleEdit = (skill) => {
    setEditSkill(skill);
    setFormOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteSkill.mutateAsync(deleteTarget.id);
      toast.success("Skill deleted.");
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete skill.");
    }
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditSkill(null);
  };

  const categoryOrder = [
    "frontend",
    "backend",
    "database",
    "devops",
    "mobile",
    "tools",
    "design",
    "other",
  ];

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="page-header flex-wrap gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Zap size={22} className="text-violet-600" />
            Skills Manager
          </h1>
          <p className="page-subtitle">
            {skills.length > 0
              ? `${skills.length} skill${skills.length !== 1 ? "s" : ""} across ${Object.keys(grouped).length} categories`
              : "Manage your skills and proficiency levels"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1 gap-0.5">
            <button
              onClick={() => setViewMode("grid")}
              className={`w-8 h-8 rounded-md flex items-center justify-center transition-all ${viewMode === "grid" ? "bg-white shadow-sm text-indigo-600" : "text-gray-400 hover:text-gray-600"}`}
              title="Grid view"
            >
              <Grid3x3 size={14} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`w-8 h-8 rounded-md flex items-center justify-center transition-all ${viewMode === "list" ? "bg-white shadow-sm text-indigo-600" : "text-gray-400 hover:text-gray-600"}`}
              title="List view"
            >
              <List size={14} />
            </button>
          </div>

          <button
            onClick={() => {
              setEditSkill(null);
              setFormOpen(true);
            }}
            className="btn btn-primary"
          >
            <Plus size={16} />
            Add Skill
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search skills…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input pl-9"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setCategoryFilter("")}
              className={`btn btn-sm ${!categoryFilter ? "btn-primary" : "btn-outline"}`}
            >
              All
            </button>
            {SKILL_CATEGORIES.map((cat) => {
              const count = skills.filter(
                (s) => s.category === cat.value,
              ).length;
              if (count === 0 && !categories.some((c) => c.value === cat.value))
                return null;
              return (
                <button
                  key={cat.value}
                  onClick={() =>
                    setCategoryFilter(
                      categoryFilter === cat.value ? "" : cat.value,
                    )
                  }
                  className={`btn btn-sm ${categoryFilter === cat.value ? "btn-primary" : "btn-outline"}`}
                >
                  {cat.label}
                  {count > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 bg-current/10 rounded-full text-[10px]">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {(search || categoryFilter) && (
            <button
              onClick={() => {
                setSearch("");
                setCategoryFilter("");
              }}
              className="btn btn-ghost btn-sm text-gray-500 ml-auto"
            >
              <X size={14} />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="card p-4 animate-pulse">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gray-200 flex-shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
              <div className="h-2 bg-gray-200 rounded-full mt-4" />
            </div>
          ))}
        </div>
      ) : skills.length === 0 ? (
        <div className="card">
          <div className="empty-state py-20">
            <div className="w-16 h-16 rounded-2xl bg-violet-50 flex items-center justify-center mb-4">
              <Zap size={28} className="text-violet-400" />
            </div>
            <p className="text-base font-semibold text-gray-700">
              No skills found
            </p>
            <p className="text-sm text-gray-400 mt-1 max-w-xs">
              {search || categoryFilter
                ? "Try adjusting your filters."
                : "Add your first skill to showcase your expertise."}
            </p>
            {!search && !categoryFilter && (
              <button
                onClick={() => {
                  setEditSkill(null);
                  setFormOpen(true);
                }}
                className="btn btn-primary mt-4"
              >
                <Plus size={15} />
                Add First Skill
              </button>
            )}
          </div>
        </div>
      ) : viewMode === "grid" ? (
        /* Grid grouped by category */
        <div
          className={`space-y-8 ${isFetching ? "opacity-70 pointer-events-none" : ""}`}
        >
          {categoryOrder.map((catKey) => {
            const catSkills = grouped[catKey];
            if (!catSkills || catSkills.length === 0) return null;
            const catInfo = getCategoryInfo(catKey);
            return (
              <div key={catKey}>
                <div className="flex items-center gap-2 mb-4">
                  <span className={`badge ${catInfo.color} font-semibold`}>
                    {catInfo.label}
                  </span>
                  <span className="text-xs text-gray-400">
                    {catSkills.length} skill{catSkills.length !== 1 ? "s" : ""}
                  </span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {catSkills.map((skill) => (
                    <SkillCard
                      key={skill.id}
                      skill={skill}
                      onEdit={handleEdit}
                      onDelete={setDeleteTarget}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List view */
        <div
          className={`table-container ${isFetching ? "opacity-70 pointer-events-none" : ""}`}
        >
          <table className="table">
            <thead>
              <tr>
                <th>Skill</th>
                <th>Category</th>
                <th>Proficiency</th>
                <th>Level</th>
                <th>Visibility</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {skills.map((skill) => (
                <SkillRow
                  key={skill.id}
                  skill={skill}
                  onEdit={handleEdit}
                  onDelete={setDeleteTarget}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Skill Form Modal */}
      <SkillFormModal
        open={formOpen}
        onClose={handleCloseForm}
        editSkill={editSkill}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Skill"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteSkill.isPending}
      />
    </div>
  );
}
