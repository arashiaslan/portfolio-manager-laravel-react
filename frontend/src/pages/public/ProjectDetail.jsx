import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { usePublicProject } from "../../hooks/useApi";
import {
  ArrowLeft,
  ExternalLink,
  Github,
  Star,
  Calendar,
  Tag,
  ChevronLeft,
  ChevronRight,
  X,
  Copy,
  Check,
  Code2,
  FolderKanban,
  AlertCircle,
  Layers,
  ImageIcon,
  Globe,
} from "lucide-react";
import { format, parseISO } from "date-fns";

// ---------------------------------------------------------------------------
// Lightbox
// ---------------------------------------------------------------------------
function Lightbox({ images, initialIndex, onClose }) {
  const [current, setCurrent] = useState(initialIndex);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setCurrent((i) => (i + 1) % images.length);
      if (e.key === "ArrowLeft")
        setCurrent((i) => (i - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [images.length, onClose]);

  const prev = () => setCurrent((i) => (i - 1 + images.length) % images.length);
  const next = () => setCurrent((i) => (i + 1) % images.length);
  const img = images[current];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Close */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10"
        aria-label="Close"
      >
        <X size={20} />
      </button>

      {/* Counter */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 text-white/70 text-sm font-medium z-10">
        {current + 1} / {images.length}
      </div>

      {/* Prev */}
      {images.length > 1 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            prev();
          }}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white transition-colors z-10"
          aria-label="Previous image"
        >
          <ChevronLeft size={22} />
        </button>
      )}

      {/* Image */}
      <div
        className="max-w-5xl max-h-[80vh] flex flex-col items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={img.image_url}
          alt={img.caption || `Image ${current + 1}`}
          className="max-h-[72vh] max-w-full object-contain rounded-xl shadow-2xl"
        />
        {img.caption && (
          <p className="text-white/60 text-sm text-center max-w-lg">
            {img.caption}
          </p>
        )}
      </div>

      {/* Next */}
      {images.length > 1 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            next();
          }}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white transition-colors z-10"
          aria-label="Next image"
        >
          <ChevronRight size={22} />
        </button>
      )}

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={(e) => {
                e.stopPropagation();
                setCurrent(i);
              }}
              className={[
                "w-2 h-2 rounded-full transition-all duration-200",
                i === current
                  ? "bg-white scale-125"
                  : "bg-white/40 hover:bg-white/70",
              ].join(" ")}
              aria-label={`Go to image ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Loading skeleton
// ---------------------------------------------------------------------------
function Skeleton() {
  return (
    <div className="min-h-screen bg-gray-50 animate-pulse">
      <div className="bg-white border-b border-gray-100 px-4 py-4">
        <div className="container-custom">
          <div className="h-4 w-48 bg-gray-200 rounded-lg" />
        </div>
      </div>
      <div className="w-full h-72 md:h-96 bg-gray-200" />
      <div className="container-custom py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-9 w-3/4 bg-gray-200 rounded-xl" />
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-full" />
              <div className="h-4 bg-gray-200 rounded w-5/6" />
              <div className="h-4 bg-gray-200 rounded w-4/5" />
            </div>
          </div>
          <div className="space-y-4">
            <div className="h-12 bg-gray-200 rounded-xl" />
            <div className="h-12 bg-gray-200 rounded-xl" />
            <div className="h-40 bg-gray-200 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Related project mini-card
// ---------------------------------------------------------------------------
function RelatedCard({ project }) {
  const thumbnail =
    project.thumbnail_url ?? project.images?.[0]?.image_url ?? null;

  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group card flex flex-col hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden"
    >
      <div className="aspect-video overflow-hidden bg-gradient-to-br from-indigo-50 to-violet-100 flex-shrink-0">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <FolderKanban size={32} className="text-indigo-200" />
          </div>
        )}
      </div>
      <div className="p-4">
        {project.category && (
          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-600 border border-indigo-100 mb-2 capitalize">
            {project.category}
          </span>
        )}
        <h4 className="font-bold text-gray-900 text-sm line-clamp-2 group-hover:text-indigo-600 transition-colors">
          {project.title}
        </h4>
        {project.description && (
          <p className="text-gray-500 text-xs line-clamp-2 mt-1 leading-relaxed">
            {project.description}
          </p>
        )}
      </div>
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------
export default function ProjectDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [copied, setCopied] = useState(false);

  const { data, isLoading, isError } = usePublicProject(slug);

  // Scroll to top on slug change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (isLoading) return <Skeleton />;

  if (isError || !data?.data?.project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center space-y-4 max-w-md">
          <div className="w-20 h-20 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center mx-auto">
            <AlertCircle size={34} className="text-red-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">
            Project not found
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed">
            The project you're looking for doesn't exist or has been removed.
          </p>
          <div className="flex gap-3 justify-center pt-2">
            <button onClick={() => navigate(-1)} className="btn btn-outline">
              <ArrowLeft size={15} />
              Go Back
            </button>
            <Link to="/projects" className="btn btn-primary">
              All Projects
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const project = data.data.project;
  const related = data.data.related ?? [];
  const images = project.images ?? [];
  const techStack = project.tech_stack ?? [];

  const allImages = project.thumbnail_url
    ? [
        {
          id: "thumb",
          image_url: project.thumbnail_url,
          caption: project.title,
        },
        ...images,
      ]
    : images;

  const formattedDate = project.created_at
    ? format(parseISO(project.created_at), "MMMM d, yyyy")
    : null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Lightbox */}
      {lightboxIndex !== null && allImages.length > 0 && (
        <Lightbox
          images={allImages}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}

      {/* ================================================================
          Breadcrumb
      ================================================================ */}
      <div className="bg-white border-b border-gray-100">
        <div className="container-custom py-3.5">
          <nav className="flex items-center gap-2 text-sm text-gray-500 flex-wrap">
            <Link to="/" className="hover:text-indigo-600 transition-colors">
              Home
            </Link>
            <span className="text-gray-300">/</span>
            <Link
              to="/projects"
              className="hover:text-indigo-600 transition-colors"
            >
              Projects
            </Link>
            <span className="text-gray-300">/</span>
            <span className="text-gray-900 font-medium truncate max-w-[200px] sm:max-w-none">
              {project.title}
            </span>
          </nav>
        </div>
      </div>

      {/* ================================================================
          Hero Image
      ================================================================ */}
      {(project.thumbnail_url || images.length > 0) && (
        <div
          className="relative w-full max-h-[28rem] overflow-hidden bg-gray-900 cursor-pointer"
          onClick={() => setLightboxIndex(0)}
        >
          <img
            src={project.thumbnail_url ?? images[0]?.image_url}
            alt={project.title}
            className="w-full max-h-[28rem] object-cover opacity-90 hover:opacity-100 transition-opacity duration-300"
          />

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Bottom-left badges */}
          <div className="absolute bottom-4 left-4 flex items-center gap-2">
            {project.category && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-sm text-white border border-white/30">
                {project.category}
              </span>
            )}
            {project.is_featured && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/90 text-white backdrop-blur-sm">
                <Star size={11} className="fill-white text-white" />
                Featured
              </span>
            )}
          </div>

          {/* Click-to-view hint */}
          <div className="absolute bottom-4 right-4 flex items-center gap-1.5 text-white/70 text-xs font-medium">
            <ImageIcon size={13} />
            Click to view
          </div>
        </div>
      )}

      {/* ================================================================
          Main Content
      ================================================================ */}
      <div className="container-custom py-10">
        {/* Back button */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-indigo-600 font-medium transition-colors duration-200"
          >
            <ArrowLeft size={15} />
            Back to Projects
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ============================================================
              Main Column (2/3)
          ============================================================ */}
          <div className="lg:col-span-2 space-y-8">
            {/* Title + description */}
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight mb-4">
                {project.title}
              </h1>
              <p className="text-gray-600 text-base leading-relaxed">
                {project.description}
              </p>
            </div>

            {/* Long description */}
            {project.long_description && (
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Layers size={18} className="text-indigo-500" />
                  About This Project
                </h2>
                <div className="prose prose-sm max-w-none text-gray-600 leading-relaxed whitespace-pre-line bg-white rounded-xl border border-gray-200 p-6">
                  {project.long_description}
                </div>
              </div>
            )}

            {/* Image Gallery */}
            {images.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <ImageIcon size={18} className="text-indigo-500" />
                  Project Screenshots
                  <span className="text-sm font-normal text-gray-400">
                    ({images.length})
                  </span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {images.map((img, index) => (
                    <div
                      key={img.id}
                      className="group relative aspect-video overflow-hidden rounded-xl border border-gray-200 bg-gray-100 cursor-pointer hover:border-indigo-300 transition-all duration-200 hover:shadow-md"
                      onClick={() =>
                        setLightboxIndex(
                          project.thumbnail_url ? index + 1 : index,
                        )
                      }
                    >
                      <img
                        src={img.image_url}
                        alt={img.caption || `Screenshot ${index + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-400"
                      />
                      {/* Hover overlay */}
                      <div className="absolute inset-0 bg-indigo-900/0 group-hover:bg-indigo-900/50 transition-all duration-300 flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 w-10 h-10 rounded-full bg-white/90 flex items-center justify-center">
                          <ImageIcon size={18} className="text-indigo-600" />
                        </div>
                      </div>
                      {img.caption && (
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <p className="text-white text-xs font-medium truncate">
                            {img.caption}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ============================================================
              Sidebar (1/3)
          ============================================================ */}
          <div className="space-y-5">
            {/* Action Buttons */}
            <div className="card p-5 space-y-3">
              <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-2">
                Links
              </h3>

              {project.demo_url && (
                <a
                  href={project.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow hover:shadow-md"
                >
                  <Globe size={16} />
                  View Live Demo
                  <ExternalLink size={13} className="ml-auto opacity-70" />
                </a>
              )}

              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow hover:shadow-md"
                >
                  <Github size={16} />
                  View Source Code
                  <ExternalLink size={13} className="ml-auto opacity-70" />
                </a>
              )}

              {!project.demo_url && !project.github_url && (
                <p className="text-sm text-gray-400 text-center py-2">
                  No public links available
                </p>
              )}
            </div>

            {/* Project Details */}
            <div className="card p-5 space-y-4">
              <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">
                Details
              </h3>

              {project.category && (
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Tag size={13} className="text-indigo-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium mb-0.5">
                      Category
                    </p>
                    <p className="text-sm text-gray-800 font-semibold capitalize">
                      {project.category}
                    </p>
                  </div>
                </div>
              )}

              {formattedDate && (
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Calendar size={13} className="text-indigo-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium mb-0.5">
                      Published
                    </p>
                    <p className="text-sm text-gray-800 font-semibold">
                      {formattedDate}
                    </p>
                  </div>
                </div>
              )}

              {images.length > 0 && (
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <ImageIcon size={13} className="text-indigo-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium mb-0.5">
                      Screenshots
                    </p>
                    <p className="text-sm text-gray-800 font-semibold">
                      {images.length} image{images.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Tech Stack */}
            {techStack.length > 0 && (
              <div className="card p-5">
                <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3 flex items-center gap-2">
                  <Code2 size={14} className="text-indigo-500" />
                  Tech Stack
                </h3>
                <div className="flex flex-wrap gap-2">
                  {techStack.map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-colors duration-150"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Share */}
            <div className="card p-5">
              <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">
                Share
              </h3>
              <button
                onClick={handleCopyUrl}
                className={[
                  "w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all duration-200",
                  copied
                    ? "bg-green-50 border-green-200 text-green-700"
                    : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700",
                ].join(" ")}
              >
                {copied ? (
                  <>
                    <Check size={14} />
                    Link Copied!
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    Copy Project URL
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ================================================================
            Related Projects
        ================================================================ */}
        {related.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  More Projects
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Other work you might find interesting
                </p>
              </div>
              <Link
                to="/projects"
                className="btn btn-outline btn-sm hidden sm:inline-flex"
              >
                View All
                <ExternalLink size={13} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((rel) => (
                <RelatedCard key={rel.id} project={rel} />
              ))}
            </div>

            <div className="mt-6 text-center sm:hidden">
              <Link to="/projects" className="btn btn-outline">
                View All Projects
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
