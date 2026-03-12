import { useQuery } from "@tanstack/react-query";
import api from "../lib/api";

// ---------------------------------------------------------------------------
// Query key factory — keeps cache keys consistent and easy to invalidate
// ---------------------------------------------------------------------------
export const queryKeys = {
  // Admin
  dashboard:   ["admin", "dashboard"],
  profile:     ["admin", "profile"],
  projects:    (params) => ["admin", "projects", params ?? {}],
  project:     (id)     => ["admin", "projects", id],
  skills:      (params) => ["admin", "skills",   params ?? {}],
  skill:       (id)     => ["admin", "skills",   id],
  experiences: (params) => ["admin", "experiences", params ?? {}],
  experience:  (id)     => ["admin", "experiences", id],
  messages:    (params) => ["admin", "messages", params ?? {}],
  message:     (id)     => ["admin", "messages", id],
  messageStats:          ["admin", "messages", "stats"],
  settings:              ["admin", "settings"],
  settingsFlat:          ["admin", "settings", "flat"],
  settingsGroups:        ["admin", "settings", "groups"],
  skillCategories:       ["admin", "skills", "categories"],
  skillLevels:           ["admin", "skills", "levels"],
  projectCategories:     ["admin", "projects", "categories"],

  // Public
  publicHome:        ["public", "home"],
  publicProfile:     ["public", "profile"],
  publicProjects:    (params) => ["public", "projects", params ?? {}],
  publicProject:     (slug)   => ["public", "projects", slug],
  publicCategories:            ["public", "projects", "categories"],
  publicSkills:      (params) => ["public", "skills",  params ?? {}],
  publicExperiences: (params) => ["public", "experiences", params ?? {}],
  publicAbout:                 ["public", "about"],
  publicResume:                ["public", "resume"],
  publicSettings:              ["public", "settings"],
};

// ---------------------------------------------------------------------------
// Generic fetcher helper
// ---------------------------------------------------------------------------
async function fetchApi(url, params) {
  const response = await api.get(url, { params });
  return response.data;
}

// ===========================================================================
// ADMIN — Dashboard
// ===========================================================================

export function useDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard,
    queryFn:  () => fetchApi("/admin/dashboard"),
    staleTime: 30_000, // 30 seconds
  });
}

// ===========================================================================
// ADMIN — Profile
// ===========================================================================

export function useProfile() {
  return useQuery({
    queryKey: queryKeys.profile,
    queryFn:  () => fetchApi("/admin/profile"),
  });
}

// ===========================================================================
// ADMIN — Projects
// ===========================================================================

export function useProjects(params) {
  return useQuery({
    queryKey: queryKeys.projects(params),
    queryFn:  () => fetchApi("/admin/projects", params),
    keepPreviousData: true,
  });
}

export function useProject(id) {
  return useQuery({
    queryKey: queryKeys.project(id),
    queryFn:  () => fetchApi(`/admin/projects/${id}`),
    enabled:  Boolean(id),
  });
}

export function useAdminProjectCategories() {
  return useQuery({
    queryKey: queryKeys.projectCategories,
    queryFn:  () => fetchApi("/admin/projects/categories"),
    staleTime: 60_000,
  });
}

// ===========================================================================
// ADMIN — Skills
// ===========================================================================

export function useSkills(params) {
  return useQuery({
    queryKey: queryKeys.skills(params),
    queryFn:  () => fetchApi("/admin/skills", params),
    keepPreviousData: true,
  });
}

export function useSkill(id) {
  return useQuery({
    queryKey: queryKeys.skill(id),
    queryFn:  () => fetchApi(`/admin/skills/${id}`),
    enabled:  Boolean(id),
  });
}

export function useSkillCategories() {
  return useQuery({
    queryKey: queryKeys.skillCategories,
    queryFn:  () => fetchApi("/admin/skills/categories"),
    staleTime: 300_000, // 5 minutes — rarely changes
  });
}

export function useSkillLevels() {
  return useQuery({
    queryKey: queryKeys.skillLevels,
    queryFn:  () => fetchApi("/admin/skills/levels"),
    staleTime: 300_000,
  });
}

// ===========================================================================
// ADMIN — Experiences
// ===========================================================================

export function useExperiences(params) {
  return useQuery({
    queryKey: queryKeys.experiences(params),
    queryFn:  () => fetchApi("/admin/experiences", params),
    keepPreviousData: true,
  });
}

export function useExperience(id) {
  return useQuery({
    queryKey: queryKeys.experience(id),
    queryFn:  () => fetchApi(`/admin/experiences/${id}`),
    enabled:  Boolean(id),
  });
}

// ===========================================================================
// ADMIN — Messages
// ===========================================================================

export function useMessages(params) {
  return useQuery({
    queryKey: queryKeys.messages(params),
    queryFn:  () => fetchApi("/admin/messages", params),
    keepPreviousData: true,
    refetchInterval: 60_000, // Auto-refresh every minute to catch new messages
  });
}

export function useMessage(id) {
  return useQuery({
    queryKey: queryKeys.message(id),
    queryFn:  () => fetchApi(`/admin/messages/${id}`),
    enabled:  Boolean(id),
  });
}

export function useMessageStats() {
  return useQuery({
    queryKey: queryKeys.messageStats,
    queryFn:  () => fetchApi("/admin/messages/stats"),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

// ===========================================================================
// ADMIN — Settings
// ===========================================================================

export function useSettings() {
  return useQuery({
    queryKey: queryKeys.settings,
    queryFn:  () => fetchApi("/admin/settings"),
    staleTime: 60_000,
  });
}

export function useSettingsFlat() {
  return useQuery({
    queryKey: queryKeys.settingsFlat,
    queryFn:  () => fetchApi("/admin/settings/flat"),
    staleTime: 60_000,
  });
}

export function useSettingsGroups() {
  return useQuery({
    queryKey: queryKeys.settingsGroups,
    queryFn:  () => fetchApi("/admin/settings/groups"),
    staleTime: 60_000,
  });
}

// ===========================================================================
// PUBLIC — Home
// ===========================================================================

export function usePublicHome() {
  return useQuery({
    queryKey: queryKeys.publicHome,
    queryFn:  () => fetchApi("/public/home"),
    staleTime: 120_000,
  });
}

// ===========================================================================
// PUBLIC — Profile
// ===========================================================================

export function usePublicProfile() {
  return useQuery({
    queryKey: queryKeys.publicProfile,
    queryFn:  () => fetchApi("/public/profile"),
    staleTime: 120_000,
  });
}

// ===========================================================================
// PUBLIC — Projects
// ===========================================================================

export function usePublicProjects(params) {
  return useQuery({
    queryKey: queryKeys.publicProjects(params),
    queryFn:  () => fetchApi("/public/projects", params),
    keepPreviousData: true,
    staleTime: 120_000,
  });
}

export function usePublicProject(slug) {
  return useQuery({
    queryKey: queryKeys.publicProject(slug),
    queryFn:  () => fetchApi(`/public/projects/${slug}`),
    enabled:  Boolean(slug),
    staleTime: 120_000,
  });
}

export function usePublicCategories() {
  return useQuery({
    queryKey: queryKeys.publicCategories,
    queryFn:  () => fetchApi("/public/projects/categories"),
    staleTime: 300_000,
  });
}

// ===========================================================================
// PUBLIC — Skills
// ===========================================================================

export function usePublicSkills(params) {
  return useQuery({
    queryKey: queryKeys.publicSkills(params),
    queryFn:  () => fetchApi("/public/skills", params),
    staleTime: 120_000,
  });
}

// ===========================================================================
// PUBLIC — Experiences
// ===========================================================================

export function usePublicExperiences(params) {
  return useQuery({
    queryKey: queryKeys.publicExperiences(params),
    queryFn:  () => fetchApi("/public/experiences", params),
    staleTime: 120_000,
  });
}

// ===========================================================================
// PUBLIC — About
// ===========================================================================

export function usePublicAbout() {
  return useQuery({
    queryKey: queryKeys.publicAbout,
    queryFn:  () => fetchApi("/public/about"),
    staleTime: 120_000,
  });
}

// ===========================================================================
// PUBLIC — Resume
// ===========================================================================

export function usePublicResume() {
  return useQuery({
    queryKey: queryKeys.publicResume,
    queryFn:  () => fetchApi("/public/resume"),
    staleTime: 120_000,
  });
}

// ===========================================================================
// PUBLIC — Settings
// ===========================================================================

export function usePublicSettings() {
  return useQuery({
    queryKey: queryKeys.publicSettings,
    queryFn:  () => fetchApi("/public/settings"),
    staleTime: 300_000,
  });
}
