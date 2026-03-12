import { Link } from "react-router-dom";
import { usePublicHome } from "../../hooks/useApi";
import { ArrowRight, Code2, Briefcase, User, Star } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { data, isLoading, error } = usePublicHome();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error || !data?.data) {
    return (
      <div className="container-custom py-20 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Oops!</h2>
        <p className="text-gray-600">Failed to load the home page data. Please try again later.</p>
      </div>
    );
  }

  const { profile, featured_projects, skills, work_experiences } = data.data;

  // Flatten skills for simple display on home (take top 8)
  const flatSkills = Object.values(skills).flat().slice(0, 8);

  return (
    <div className="pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/50 to-white pt-24 pb-32">
        <div className="absolute inset-0 z-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none mix-blend-overlay"></div>
        <div className="container-custom relative z-10 flex flex-col md:flex-row items-center gap-12">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex-1 space-y-6 text-center md:text-left"
          >
            <div className="inline-block px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-700 text-sm font-medium">
              Hello, I'm {profile?.full_name || "a Developer"}
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 tracking-tight leading-tight">
              Crafting <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">
                Digital Experiences
              </span>
            </h1>
            <p className="text-lg text-gray-600 max-w-xl mx-auto md:mx-0 leading-relaxed">
              {profile?.short_description || "Passionate about building scalable applications and beautiful interfaces."}
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-4">
              <Link to="/projects" className="btn btn-primary px-8 py-3.5 shadow-lg shadow-indigo-600/20 text-base">
                View My Work
                <ArrowRight size={18} className="ml-1" />
              </Link>
              <Link to="/about" className="btn btn-outline px-8 py-3.5 text-base">
                More About Me
              </Link>
            </div>
          </motion.div>
          
          {profile?.avatar_url && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex-1 max-w-sm md:max-w-md"
            >
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-tr from-indigo-500 to-violet-500 rounded-full blur-2xl opacity-30 animate-pulse"></div>
                <img 
                  src={profile.avatar_url} 
                  alt={profile.full_name} 
                  className="relative z-10 w-full aspect-square object-cover rounded-3xl shadow-2xl border-4 border-white"
                />
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* Featured Projects */}
      {featured_projects?.length > 0 && (
        <section className="py-20 bg-white">
          <div className="container-custom">
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                  <Star className="text-amber-500" size={28} />
                  Featured Projects
                </h2>
                <p className="text-gray-600 mt-2">Some of my best recent work.</p>
              </div>
              <Link to="/projects" className="hidden sm:flex text-indigo-600 font-medium hover:text-indigo-800 items-center gap-1 transition-colors">
                View All <ArrowRight size={16} />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featured_projects.map((project, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                  key={project.id} 
                  className="group bg-white border border-gray-100 rounded-3xl overflow-hidden hover:shadow-xl hover:shadow-indigo-900/5 transition-all duration-300 flex flex-col"
                >
                  <Link to={`/projects/${project.slug}`} className="block relative aspect-video overflow-hidden bg-gray-100">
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
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </Link>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">{project.category}</span>
                    </div>
                    <Link to={`/projects/${project.slug}`}>
                      <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors line-clamp-1">{project.title}</h3>
                    </Link>
                    <p className="text-gray-600 text-sm line-clamp-2 mb-6 flex-1">{project.description}</p>
                    <Link to={`/projects/${project.slug}`} className="text-sm font-medium text-gray-900 flex items-center gap-1 group/link">
                      Read Case Study <ArrowRight size={14} className="group-hover/link:translate-x-1 transition-transform text-indigo-600" />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
            
            <div className="mt-10 text-center sm:hidden">
              <Link to="/projects" className="btn btn-outline w-full justify-center">
                View All Projects
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Top Skills */}
      {flatSkills.length > 0 && (
        <section className="py-20 bg-gray-50 border-y border-gray-100">
          <div className="container-custom">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 flex items-center justify-center gap-2 mb-2">
                <Code2 className="text-indigo-600" size={28} />
                Core Technologies
              </h2>
              <p className="text-gray-600">The tools I use to bring ideas to life.</p>
            </div>
            
            <div className="flex flex-wrap justify-center gap-4 max-w-4xl mx-auto">
              {flatSkills.map((skill, i) => (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                  key={skill.id} 
                  className="bg-white px-5 py-3 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-3 hover:shadow-md hover:border-indigo-100 transition-all group cursor-default"
                >
                  {skill.icon_url ? (
                    <img src={skill.icon_url} alt={skill.name} className="w-6 h-6 object-contain group-hover:scale-110 transition-transform" />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-indigo-500" />
                  )}
                  <span className="font-semibold text-gray-800">{skill.name}</span>
                </motion.div>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link to="/skills" className="text-indigo-600 font-medium hover:text-indigo-800 inline-flex items-center gap-1">
                View All Skills <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Call to Action */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-indigo-600 z-0"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay z-0 pointer-events-none"></div>
        <div className="absolute inset-0 z-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        
        <div className="container-custom relative z-10 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Let's build something amazing</h2>
          <p className="text-indigo-100 text-lg mb-10 max-w-2xl mx-auto">
            Whether you have a specific project in mind or just want to explore possibilities, I'm always open to discussing new opportunities.
          </p>
          <Link to="/contact" className="inline-flex items-center justify-center bg-white text-indigo-600 hover:bg-indigo-50 px-8 py-4 rounded-xl font-bold transition-colors shadow-xl text-lg gap-2">
            <User size={20} />
            Get In Touch
          </Link>
        </div>
      </section>
    </div>
  );
}
