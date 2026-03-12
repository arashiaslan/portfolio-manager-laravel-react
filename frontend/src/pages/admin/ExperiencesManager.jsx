import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import {
  Briefcase,
  GraduationCap,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  MapPin,
  Calendar,
  Building2,
  ExternalLink,
  AlertCircle,
  Clock,
  CheckCircle,
} from "lucide-react";
import { useExperiences } from "../../hooks/useApi";
import {
  useCreateExperience,
  useUpdateExperience,
  useDeleteExperience,
} from "../../hooks/useMutations";

// ---------------------------------------------------------------------------
// Zod schema
// ---------------------------------------------------------------------------
const experienceSchema = z
  .object({
    title: z.string().min(1, "Title is required").max(255),
    organization: z.string().min(1, "Organization is required").max(255),
    location: z.string().max(255).optional().or(z.literal("")),
    start_date: z.string().min(1, "Start date is required"),
    end_date: z.string().optional().or(z.literal("")),
    is_current: z.boolean().optional(),
    description: z.string().optional().or(z.literal("")),
    type: z.enum(["work", "education"]),
    organization_url: z
      .string()
      .url("Must be a valid URL")
      .max(255)
      .optional()
      .or(z.literal("")),
  })
  .refine(
    (data) => {
      if (!data.is_current && !data.end_date) return true; // allow missing end_date on edit
      if (data.is_current) return true;
      if (data.end_date && data.start_date) {
        return new Date(data.end_date) >= new Date(data.start_date);
      }
      return true;
    },
    {
      message: "End date must be on or after the start date",
      path: ["end_date"],
    },
  );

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
// Experience Form Modal (slide-over)
// ---------------------------------------------------------------------------
function ExperienceFormModal({ open, onClose, editExperience, defaultType }) {
  const createExperience = useCreateExperience();
  const updateExperience = useUpdateExperience();

  const isEditing = Boolean(editExperience);

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(experienceSchema),
    defaultValues: {
      title: "",
      organization: "",
      location: "",
      start_date: "",
      end_date: "",
      is_current: false,
      description: "",
      type: defaultType ?? "work",
      organization_url: "",
    },
  });

  const isCurrent = watch("is_current");
  const entryType = watch("type");

  useEffect(() => {
    if (open) {
      if (editExperience) {
        reset({
          title: editExperience.title || "",
          organization: editExperience.organization || "",
          location: editExperience.location || "",
          start_date: editExperience.start_date || "",
          end_date: editExperience.end_date || "",
          is_current: editExperience.is_current ?? false,
          description: editExperience.description || "",
          type: editExperience.type || "work",
          organization_url: editExperience.organization_url || "",
        });
      } else {
        reset({
          title: "",
          organization: "",
          location: "",
          start_date: "",
          end_date: "",
          is_current: false,
          description: "",
          type: defaultType ?? "work",
          organization_url: "",
        });
      }
    }
  }, [editExperience, open, defaultType, reset]);

  // Clear end_date when is_current is toggled on
  useEffect(() => {
    if (isCurrent) {
      setValue("end_date", "");
    }
  }, [isCurrent, setValue]);

  const onSubmit = async (values) => {
    const payload = { ...values };
    if (payload.is_current) {
      payload.end_date = "";
    }

    try {
      if (isEditing) {
        await updateExperience.mutateAsync({
          id: editExperience.id,
          data: payload,
        });
        toast.success("Experience updated successfully!");
      } else {
        await createExperience.mutateAsync(payload);
        toast.success("Experience entry created successfully!");
      }
      onClose();
    } catch (err) {
      const msg =
        err?.response?.data?.message || "Failed to save experience entry.";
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
      <div className="relative bg-white h-full w-full max-w-xl shadow-2xl flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
              {entryType === "work" ? (
                <Briefcase size={15} className="text-emerald-600" />
              ) : (
                <GraduationCap size={15} className="text-emerald-600" />
              )}
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                {isEditing ? "Edit Entry" : "Add New Entry"}
              </h2>
              <p className="text-xs text-gray-400">
                {isEditing
                  ? "Update experience details"
                  : "Add to your timeline"}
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
            {/* Type Toggle */}
            <div>
              <label className="form-label">Entry Type</label>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => field.onChange("work")}
                      className={[
                        "flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border-2 text-sm font-medium transition-all",
                        field.value === "work"
                          ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                          : "border-gray-200 text-gray-500 hover:border-gray-300",
                      ].join(" ")}
                    >
                      <Briefcase size={15} />
                      Work Experience
                    </button>
                    <button
                      type="button"
                      onClick={() => field.onChange("education")}
                      className={[
                        "flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border-2 text-sm font-medium transition-all",
                        field.value === "education"
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-gray-200 text-gray-500 hover:border-gray-300",
                      ].join(" ")}
                    >
                      <GraduationCap size={15} />
                      Education
                    </button>
                  </div>
                )}
              />
            </div>

            {/* Title */}
            <div>
              <label className="form-label">
                {entryType === "work"
                  ? "Job Title / Position *"
                  : "Degree / Certificate *"}
              </label>
              <input
                type="text"
                placeholder={
                  entryType === "work"
                    ? "e.g. Senior Full Stack Developer"
                    : "e.g. B.Sc. Computer Science"
                }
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

            {/* Organization */}
            <div>
              <label className="form-label">
                {entryType === "work"
                  ? "Company / Organization *"
                  : "School / Institution *"}
              </label>
              <div className="relative">
                <Building2
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder={
                    entryType === "work"
                      ? "e.g. TechCorp Solutions"
                      : "e.g. MIT"
                  }
                  {...register("organization")}
                  className={`form-input pl-9 ${errors.organization ? "border-red-400" : ""}`}
                />
              </div>
              {errors.organization && (
                <p className="form-error flex items-center gap-1 mt-1">
                  <AlertCircle size={11} />
                  {errors.organization.message}
                </p>
              )}
            </div>

            {/* Location */}
            <div>
              <label className="form-label">Location</label>
              <div className="relative">
                <MapPin
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="e.g. San Francisco, CA / Remote / Online"
                  {...register("location")}
                  className="form-input pl-9"
                />
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Start Date *</label>
                <div className="relative">
                  <Calendar
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="date"
                    {...register("start_date")}
                    className={`form-input pl-9 ${errors.start_date ? "border-red-400" : ""}`}
                  />
                </div>
                {errors.start_date && (
                  <p className="form-error flex items-center gap-1 mt-1">
                    <AlertCircle size={11} />
                    {errors.start_date.message}
                  </p>
                )}
              </div>

              <div>
                <label className="form-label">
                  End Date{" "}
                  {isCurrent && (
                    <span className="text-emerald-500 font-normal text-[10px]">
                      (Present)
                    </span>
                  )}
                </label>
                <div className="relative">
                  <Calendar
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="date"
                    disabled={isCurrent}
                    {...register("end_date")}
                    className={`form-input pl-9 ${isCurrent ? "opacity-50 cursor-not-allowed bg-gray-50" : ""} ${errors.end_date ? "border-red-400" : ""}`}
                  />
                </div>
                {errors.end_date && (
                  <p className="form-error flex items-center gap-1 mt-1">
                    <AlertCircle size={11} />
                    {errors.end_date.message}
                  </p>
                )}
              </div>
            </div>

            {/* Currently working here */}
            <div>
              <Controller
                name="is_current"
                control={control}
                render={({ field }) => (
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors">
                    <div
                      className={[
                        "relative w-10 h-5 rounded-full transition-colors duration-200",
                        field.value ? "bg-emerald-500" : "bg-gray-300",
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
                        checked={field.value ?? false}
                        onChange={(e) => field.onChange(e.target.checked)}
                        className="sr-only"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        {entryType === "work"
                          ? "I currently work here"
                          : "Currently studying here"}
                      </p>
                      <p className="text-xs text-gray-400">
                        {field.value
                          ? "End date will be shown as 'Present'"
                          : "Toggle if this is your current position"}
                      </p>
                    </div>
                  </label>
                )}
              />
            </div>

            {/* Description */}
            <div>
              <label className="form-label">Description</label>
              <textarea
                rows={5}
                placeholder={
                  entryType === "work"
                    ? "Describe your responsibilities, achievements, and impact…"
                    : "Describe your studies, specialization, thesis, or achievements…"
                }
                {...register("description")}
                className="form-textarea"
              />
            </div>

            {/* Organization URL */}
            <div>
              <label className="form-label">
                {entryType === "work"
                  ? "Company Website"
                  : "Institution Website"}
              </label>
              <div className="relative">
                <ExternalLink
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="url"
                  placeholder="https://example.com"
                  {...register("organization_url")}
                  className={`form-input pl-9 ${errors.organization_url ? "border-red-400" : ""}`}
                />
              </div>
              {errors.organization_url && (
                <p className="form-error flex items-center gap-1 mt-1">
                  <AlertCircle size={11} />
                  {errors.organization_url.message}
                </p>
              )}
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
              isSubmitting ||
              createExperience.isPending ||
              updateExperience.isPending
            }
            className="btn btn-primary"
          >
            {isSubmitting ||
            createExperience.isPending ||
            updateExperience.isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Save size={14} />
                {isEditing ? "Update Entry" : "Create Entry"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Timeline Entry Card
// ---------------------------------------------------------------------------
function TimelineEntry({ experience, onEdit, onDelete }) {
  const isWork = experience.type === "work";
  const accentColor = isWork ? "border-emerald-500" : "border-blue-500";
  const iconBg = isWork ? "bg-emerald-100" : "bg-blue-100";
  const iconColor = isWork ? "text-emerald-600" : "text-blue-600";

  return (
    <div className="relative pl-8 pb-8 last:pb-0 group">
      {/* Timeline line */}
      <div className="absolute left-3 top-6 bottom-0 w-px bg-gray-200 group-last:hidden" />

      {/* Timeline dot */}
      <div
        className={`absolute left-0 top-1.5 w-6 h-6 rounded-full border-2 border-white shadow-sm flex items-center justify-center z-10 ${isWork ? "bg-emerald-100 ring-2 ring-emerald-200" : "bg-blue-100 ring-2 ring-blue-200"}`}
      >
        {isWork ? (
          <Briefcase size={11} className="text-emerald-600" />
        ) : (
          <GraduationCap size={11} className="text-blue-600" />
        )}
      </div>

      {/* Card */}
      <div
        className={`card border-l-4 ${accentColor} hover:shadow-md transition-shadow duration-200`}
      >
        <div className="p-4">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-gray-900">
                  {experience.title}
                </h3>
                {experience.is_current && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-semibold rounded-full">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    Current
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <div className="flex items-center gap-1 text-xs text-gray-600 font-medium">
                  <Building2 size={11} className="text-gray-400" />
                  {experience.organization_url ? (
                    <a
                      href={experience.organization_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-indigo-600 transition-colors"
                    >
                      {experience.organization}
                    </a>
                  ) : (
                    experience.organization
                  )}
                </div>

                {experience.location && (
                  <>
                    <span className="text-gray-300">·</span>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <MapPin size={10} className="text-gray-400" />
                      {experience.location}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
              <button
                onClick={() => onEdit(experience)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
                title="Edit"
              >
                <Pencil size={13} />
              </button>
              <button
                onClick={() => onDelete(experience)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                title="Delete"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>

          {/* Period & Duration */}
          <div className="flex items-center gap-3 mb-3 flex-wrap">
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Calendar size={11} className="text-gray-400" />
              <span>{experience.period}</span>
            </div>
            {experience.duration && (
              <>
                <span className="text-gray-300">·</span>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Clock size={11} className="text-gray-400" />
                  <span>{experience.duration}</span>
                </div>
              </>
            )}
          </div>

          {/* Description */}
          {experience.description && (
            <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
              {experience.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ExperiencesManager page
// ---------------------------------------------------------------------------
export default function ExperiencesManager() {
  const [formOpen, setFormOpen] = useState(false);
  const [editExperience, setEditExperience] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [activeTab, setActiveTab] = useState("all"); // "all" | "work" | "education"
  const [search, setSearch] = useState("");
  const [defaultFormType, setDefaultFormType] = useState("work");

  const params = {
    all: true,
    search: search || undefined,
    type: activeTab !== "all" ? activeTab : undefined,
    sort_by: "sort_order",
    sort_dir: "asc",
  };

  const { data, isLoading, isFetching } = useExperiences(params);
  const deleteExperience = useDeleteExperience();

  const experiences = data?.data ?? [];

  // Separate counts for tabs
  const allParams = { all: true };
  const { data: allData } = useExperiences(allParams);
  const allExperiences = allData?.data ?? [];
  const workCount = allExperiences.filter((e) => e.type === "work").length;
  const educationCount = allExperiences.filter(
    (e) => e.type === "education",
  ).length;

  const handleEdit = (experience) => {
    setEditExperience(experience);
    setFormOpen(true);
  };

  const handleAddNew = (type = "work") => {
    setEditExperience(null);
    setDefaultFormType(type);
    setFormOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteExperience.mutateAsync(deleteTarget.id);
      toast.success("Experience entry deleted.");
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete entry.");
    }
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditExperience(null);
  };

  // ---------------------------------------------------------------------------
  // Tabs config
  // ---------------------------------------------------------------------------
  const tabs = [
    {
      key: "all",
      label: "All Entries",
      count: allExperiences.length,
      icon: Briefcase,
    },
    {
      key: "work",
      label: "Work Experience",
      count: workCount,
      icon: Briefcase,
    },
    {
      key: "education",
      label: "Education",
      count: educationCount,
      icon: GraduationCap,
    },
  ];

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="page-header flex-wrap gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Briefcase size={22} className="text-emerald-600" />
            Experience & Resume
          </h1>
          <p className="page-subtitle">
            Manage your work history and educational background
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleAddNew("education")}
            className="btn btn-outline btn-sm"
          >
            <GraduationCap size={15} />
            Add Education
          </button>
          <button
            onClick={() => handleAddNew("work")}
            className="btn btn-primary"
          >
            <Plus size={16} />
            Add Experience
          </button>
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
            <Briefcase size={18} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-xl font-bold text-gray-900">{workCount}</p>
            <p className="text-xs text-gray-500">Work Entries</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
            <GraduationCap size={18} className="text-blue-600" />
          </div>
          <div>
            <p className="text-xl font-bold text-gray-900">{educationCount}</p>
            <p className="text-xs text-gray-500">Education Entries</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
            <CheckCircle size={18} className="text-indigo-600" />
          </div>
          <div>
            <p className="text-xl font-bold text-gray-900">
              {allExperiences.filter((e) => e.is_current).length}
            </p>
            <p className="text-xs text-gray-500">Currently Active</p>
          </div>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="card">
        {/* Tab bar */}
        <div className="flex items-center justify-between border-b border-gray-200 px-4 pt-1">
          <div className="flex gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={[
                    "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all",
                    activeTab === tab.key
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300",
                  ].join(" ")}
                >
                  <Icon size={14} />
                  {tab.label}
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      activeTab === tab.key
                        ? "bg-indigo-100 text-indigo-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search */}
          <div className="relative py-2">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search entries…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input pl-9 w-64"
            />
          </div>
        </div>

        {/* Timeline content */}
        <div className="p-6">
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="pl-8 animate-pulse">
                  <div className="card p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-1/3" />
                    <div className="h-3 bg-gray-100 rounded w-1/4" />
                    <div className="h-3 bg-gray-100 rounded w-full" />
                    <div className="h-3 bg-gray-100 rounded w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : experiences.length === 0 ? (
            <div className="empty-state py-16">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mb-4">
                {activeTab === "education" ? (
                  <GraduationCap size={28} className="text-emerald-400" />
                ) : (
                  <Briefcase size={28} className="text-emerald-400" />
                )}
              </div>
              <p className="text-base font-semibold text-gray-700">
                No entries found
              </p>
              <p className="text-sm text-gray-400 mt-1 max-w-xs">
                {search
                  ? "Try adjusting your search."
                  : activeTab === "education"
                    ? "Add your educational background."
                    : activeTab === "work"
                      ? "Add your work experience."
                      : "Add your first experience or education entry."}
              </p>
              <button
                onClick={() =>
                  handleAddNew(activeTab === "education" ? "education" : "work")
                }
                className="btn btn-primary mt-4"
              >
                <Plus size={15} />
                Add First Entry
              </button>
            </div>
          ) : (
            <div
              className={`space-y-0 ${isFetching ? "opacity-70 pointer-events-none" : ""}`}
            >
              {experiences.map((experience) => (
                <TimelineEntry
                  key={experience.id}
                  experience={experience}
                  onEdit={handleEdit}
                  onDelete={setDeleteTarget}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Experience Form Modal */}
      <ExperienceFormModal
        open={formOpen}
        onClose={handleCloseForm}
        editExperience={editExperience}
        defaultType={defaultFormType}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Entry"
        message={`Are you sure you want to delete "${deleteTarget?.title} at ${deleteTarget?.organization}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteExperience.isPending}
      />
    </div>
  );
}
