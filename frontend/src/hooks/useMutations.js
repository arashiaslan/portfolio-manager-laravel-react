import { useMutation, useQueryClient } from "@tanstack/react-query";
import api, { buildFormData } from "../lib/api";
import { queryKeys } from "./useApi";

// ---------------------------------------------------------------------------
// Helper — post as multipart/form-data
// ---------------------------------------------------------------------------
function postFormData(url, data) {
  return api.post(url, buildFormData(data), {
    headers: { "Content-Type": "multipart/form-data" },
  });
}

// ===========================================================================
// PROFILE
// ===========================================================================

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => postFormData("/admin/profile", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicProfile });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicHome });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicAbout });
    },
  });
}

export function useDeleteProfilePhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.delete("/admin/profile/photo"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicProfile });
    },
  });
}

export function useDeleteProfileCv() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.delete("/admin/profile/cv"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicProfile });
    },
  });
}

// ===========================================================================
// PROJECTS
// ===========================================================================

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => postFormData("/admin/projects", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
      queryClient.invalidateQueries({ queryKey: ["public", "projects"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicHome });
      queryClient.invalidateQueries({
        queryKey: queryKeys.projectCategories,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.publicCategories,
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) =>
      postFormData(`/admin/projects/${id}`, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
      queryClient.invalidateQueries({
        queryKey: queryKeys.project(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: ["public", "projects"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicHome });
      queryClient.invalidateQueries({
        queryKey: queryKeys.projectCategories,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.publicCategories,
      });
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => api.delete(`/admin/projects/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
      queryClient.invalidateQueries({ queryKey: ["public", "projects"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicHome });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      queryClient.invalidateQueries({
        queryKey: queryKeys.projectCategories,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.publicCategories,
      });
    },
  });
}

export function useToggleFeatured() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) =>
      api.patch(`/admin/projects/${id}/toggle-featured`),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.project(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicHome });
      queryClient.invalidateQueries({ queryKey: ["public", "projects"] });
    },
  });
}

export function useToggleProjectStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) =>
      api.patch(`/admin/projects/${id}/toggle-status`),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.project(id) });
      queryClient.invalidateQueries({ queryKey: ["public", "projects"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicHome });
    },
  });
}

export function useDeleteProjectImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ projectId, imageId }) =>
      api.delete(`/admin/projects/${projectId}/images/${imageId}`),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.project(variables.projectId),
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
    },
  });
}

export function useReorderProjects() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (order) => api.post("/admin/projects/reorder", { order }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "projects"] });
      queryClient.invalidateQueries({ queryKey: ["public", "projects"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicHome });
    },
  });
}

// ===========================================================================
// SKILLS
// ===========================================================================

export function useCreateSkill() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => postFormData("/admin/skills", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "skills"] });
      queryClient.invalidateQueries({ queryKey: ["public", "skills"] });
      queryClient.invalidateQueries({
        queryKey: queryKeys.skillCategories,
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicHome });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicAbout });
    },
  });
}

export function useUpdateSkill() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) =>
      postFormData(`/admin/skills/${id}`, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "skills"] });
      queryClient.invalidateQueries({
        queryKey: queryKeys.skill(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: ["public", "skills"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicHome });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicAbout });
    },
  });
}

export function useDeleteSkill() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => api.delete(`/admin/skills/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "skills"] });
      queryClient.invalidateQueries({ queryKey: ["public", "skills"] });
      queryClient.invalidateQueries({
        queryKey: queryKeys.skillCategories,
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicHome });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicAbout });
    },
  });
}

export function useToggleSkillVisibility() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) =>
      api.patch(`/admin/skills/${id}/toggle-visibility`),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "skills"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.skill(id) });
      queryClient.invalidateQueries({ queryKey: ["public", "skills"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicHome });
    },
  });
}

export function useReorderSkills() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (order) => api.post("/admin/skills/reorder", { order }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "skills"] });
      queryClient.invalidateQueries({ queryKey: ["public", "skills"] });
    },
  });
}

// ===========================================================================
// EXPERIENCES
// ===========================================================================

export function useCreateExperience() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => postFormData("/admin/experiences", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "experiences"] });
      queryClient.invalidateQueries({ queryKey: ["public", "experiences"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicAbout });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicResume });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicHome });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

export function useUpdateExperience() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) =>
      postFormData(`/admin/experiences/${id}`, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "experiences"] });
      queryClient.invalidateQueries({
        queryKey: queryKeys.experience(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: ["public", "experiences"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicAbout });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicResume });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicHome });
    },
  });
}

export function useDeleteExperience() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => api.delete(`/admin/experiences/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "experiences"] });
      queryClient.invalidateQueries({ queryKey: ["public", "experiences"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicAbout });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicResume });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicHome });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

export function useReorderExperiences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (order) =>
      api.post("/admin/experiences/reorder", { order }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "experiences"] });
      queryClient.invalidateQueries({ queryKey: ["public", "experiences"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicAbout });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicResume });
    },
  });
}

// ===========================================================================
// MESSAGES
// ===========================================================================

export function useMarkMessageRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => api.patch(`/admin/messages/${id}/read`),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.message(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.messageStats });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

export function useMarkMessageUnread() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => api.patch(`/admin/messages/${id}/unread`),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.message(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.messageStats });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

export function useDeleteMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => api.delete(`/admin/messages/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.messageStats });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

export function useMarkAllMessagesRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.post("/admin/messages/mark-all-read"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.messageStats });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

export function useBulkDeleteMessages() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ids) => api.delete("/admin/messages/bulk", { data: { ids } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.messageStats });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

export function useBulkMarkMessagesRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ids) => api.post("/admin/messages/bulk-read", { ids }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.messageStats });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

// ===========================================================================
// SETTINGS
// ===========================================================================

export function useUpdateSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => api.put("/admin/settings", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings });
      queryClient.invalidateQueries({ queryKey: queryKeys.settingsFlat });
      queryClient.invalidateQueries({ queryKey: queryKeys.settingsGroups });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicSettings });
    },
  });
}

export function useUpdateSingleSetting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ key, value }) =>
      api.put(`/admin/settings/${key}`, { value }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings });
      queryClient.invalidateQueries({ queryKey: queryKeys.settingsFlat });
      queryClient.invalidateQueries({ queryKey: queryKeys.settingsGroups });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicSettings });
    },
  });
}

export function useResetSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (keys) => api.post("/admin/settings/reset", keys ? { keys } : {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings });
      queryClient.invalidateQueries({ queryKey: queryKeys.settingsFlat });
      queryClient.invalidateQueries({ queryKey: queryKeys.settingsGroups });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicSettings });
    },
  });
}

// ===========================================================================
// PUBLIC — Contact form
// ===========================================================================

export function useSendMessage() {
  return useMutation({
    mutationFn: (data) => api.post("/public/contact", data),
    // No cache invalidation needed for public contact submissions
  });
}
