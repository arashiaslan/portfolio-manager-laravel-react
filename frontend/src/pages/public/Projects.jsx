import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { usePublicProjects, usePublicCategories } from "../../hooks/useApi";
import { Search, Filter, Code2, ArrowRight, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Projects() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "";
  const initialSearch = searchParams.get("search") || "";
  const initialPage = parseInt(searchParams.get("page") || "1", 10);

  const [category, setCategory] = useState(initialCategory);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [page, setPage] = useState(initialPage);

  const { data: categoriesData } = usePublicCategories();
  const categories = categoriesData?.data || [];

  const { data, isLoading, isError } = usePublicProjects({
    category,
    search: searchTerm,
    page,
    per_page: 9,
  });

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm !== searchInput) {
        setSearchTerm(searchInput);
        setPage(1); // Reset page on search
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput, searchTerm]);

  // Sync params to URL
  useEffect(() => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (searchTerm) params.set("search", searchTerm);
    if (page > 1) params.set("page", page.toString());
    setSearchParams(params, { replace: true });
  }, [category, searchTerm, page, setSearchParams]);

  const projects = data?.data || [];
  const meta = data?.meta;

  const handleCategoryChange = (cat) => {
    setCategory(cat === category ? "" : cat);
    setPage(1);
  };

  const handleClearFilters = () => {
    setCategory("");
    setSearchInput("");
    setSearchTerm("");
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <section className="bg-white border-b border-gray-100 pt-16 pb-12">
        <div className="container-custom text-center max-w-3xl">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6"
          >
            My Projects
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-gray-600 leading-relaxed"
          >
            A collection of web applications, experiments, and open-source tools I've built. Explore by category or search for something specific.
          </motion.p>
        </div>
      </section>

      <div className="container-custom py-10">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          {/* Sidebar / Filters */}
          <div className="w-full md:w-64 flex-shrink-0 space-y-6">
            {/* Search */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
              <label className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                <Search size={16} className="text-indigo-500" />
                Search Projects
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. React, E-commerce..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full pl-4 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-sm"
                />
                {searchInput && (
                  <button
                    onClick={() => setSearchInput("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>

            {/* Categories */}
            {categories.length > 0 && (
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-bold text-gray-900 flex items-center gap-2">
                    <Filter size={16} className="text-indigo-500" />
                    Categories
                  </label>
                </div>
                <div className="space-y-2">
                  <button
                    onClick={() => handleCategoryChange("")}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      category === ""
                        ? "bg-indigo-50 text-indigo-700 font-semibold"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium"
                    }`}
                  >
                    All Projects
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c}
                      onClick={() => handleCategoryChange(c)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors capitalize ${
                        category === c
                          ? "bg-indigo-50 text-indigo-700 font-semibold"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="flex-1 w-full">
            {/* Active Filters Bar */}
            {(category || searchTerm) && (
              <div className="mb-6 flex flex-wrap items-center gap-3">
                <span className="text-sm text-gray-500">Filters active:</span>
                {category && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full capitalize border border-indigo-100">
                    {category}
                    <button onClick={() => setCategory("")} className="hover:text-indigo-900">
                      <X size={14} />
                    </button>
                  </span>
                )}
                {searchTerm && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full border border-gray-200">
                    "{searchTerm}"
                    <button onClick={() => setSearchInput("")} className="hover:text-gray-900">
                      <X size={14} />
                    </button>
                  </span>
                )}
                <button
                  onClick={handleClearFilters}
                  className="text-xs text-indigo-600 hover:underline hover:text-indigo-800 ml-auto md:ml-2 font-medium"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Content State */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse bg-white rounded-3xl h-[360px] border border-gray-100" />
                ))}
              </div>
            ) : isError ? (
              <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
                <p className="text-red-500 mb-2">Failed to load projects</p>
                <button onClick={() => window.location.reload()} className="btn btn-outline btn-sm">Try Again</button>
              </div>
            ) : projects.length === 0 ? (
              <div className="text-center py-24 bg-white rounded-3xl border border-gray-100 border-dashed">
                <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-4">
                  <Search size={24} className="text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No projects found</h3>
                <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                  We couldn't find any projects matching your current filters.
                </p>
                <button onClick={handleClearFilters} className="btn btn-primary">
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  <AnimatePresence mode="popLayout">
                    {projects.map((project, i) => (
                      <motion.div
                        key={project.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3, delay: i * 0.05 }}
                        className="group bg-white border border-gray-100 rounded-3xl overflow-hidden hover:shadow-xl hover:shadow-indigo-900/5 transition-all duration-300 flex flex-col h-full"
                      >
                        <Link to={`/projects/${project.slug}`} className="block relative aspect-video overflow-hidden bg-gray-100 shrink-0">
                          {project.thumbnail_url ? (
                            <img 
                              src={project.thumbnail_url} 
                              alt={project.title} 
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Code2 size={40} className="text-gray-300" />
                            </div>
                          )}
                          {project.is_featured && (
                            <div className="absolute top-3 right-3 bg-amber-500 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider shadow-sm">
                              Featured
                            </div>
                          )}
                        </Link>
                        <div className="p-6 flex flex-col flex-1">
                          {project.category && (
                            <div className="mb-3">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                                {project.category}
                              </span>
                            </div>
                          )}
                          <Link to={`/projects/${project.slug}`}>
                            <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors line-clamp-1">
                              {project.title}
                            </h3>
                          </Link>
                          <p className="text-gray-600 text-sm line-clamp-2 mb-6 flex-1">
                            {project.description}
                          </p>
                          <div className="mt-auto">
                            <Link 
                              to={`/projects/${project.slug}`} 
                              className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-900 hover:text-indigo-600 group/link"
                            >
                              View Details 
                              <ArrowRight size={14} className="group-hover/link:translate-x-1 transition-transform" />
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                
                {/* Pagination */}
                {meta?.last_page > 1 && (
                  <div className="mt-12 flex items-center justify-center gap-2">
                    <button
                      disabled={page === 1}
                      onClick={() => setPage(p => p - 1)}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Previous
                    </button>
                    
                    <div className="flex items-center gap-1 hidden sm:flex">
                      {[...Array(meta.last_page)].map((_, i) => {
                        const pageNum = i + 1;
                        // Simple pagination display logic to not overflow
                        if (
                          pageNum === 1 ||
                          pageNum === meta.last_page ||
                          (pageNum >= page - 1 && pageNum <= page + 1)
                        ) {
                          return (
                            <button
                              key={pageNum}
                              onClick={() => setPage(pageNum)}
                              className={`w-10 h-10 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center ${
                                page === pageNum
                                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                                  : "text-gray-600 hover:bg-gray-100 border border-transparent"
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        } else if (
                          pageNum === page - 2 ||
                          pageNum === page + 2
                        ) {
                          return <span key={pageNum} className="text-gray-400 w-6 text-center">...</span>;
                        }
                        return null;
                      })}
                    </div>
                    
                    <button
                      disabled={page === meta.last_page}
                      onClick={() => setPage(p => p + 1)}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
