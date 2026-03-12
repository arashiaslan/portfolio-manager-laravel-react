import { usePublicAbout } from "../../hooks/useApi";
import { 
  User, 
  MapPin, 
  Mail, 
  Briefcase, 
  GraduationCap, 
  FileText,
  Download,
  Calendar,
  Building
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { motion } from "framer-motion";

export default function About() {
  const { data, isLoading, isError } = usePublicAbout();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="container-custom py-20 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Error</h2>
        <p className="text-gray-600">Failed to load about page data.</p>
      </div>
    );
  }

  const { profile, work_experiences, education, skills } = data.data;

  const formatDateRange = (start, end, isCurrent) => {
    if (!start) return "";
    const startDate = format(parseISO(start), "MMM yyyy");
    if (isCurrent) return `${startDate} — Present`;
    if (!end) return startDate;
    return `${startDate} — ${format(parseISO(end), "MMM yyyy")}`;
  };

  return (
    <div className="pb-24">
      {/* Header */}
      <section className="bg-white border-b border-gray-100 pt-16 pb-12">
        <div className="container-custom text-center max-w-3xl">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6"
          >
            About Me
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-gray-600 leading-relaxed"
          >
            {profile?.short_description || "Get to know more about my background, experiences, and what drives me."}
          </motion.p>
        </div>
      </section>

      <div className="container-custom py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          
          {/* Main Content Column */}
          <div className="lg:col-span-8 space-y-16">
            
            {/* Bio Section */}
            {profile?.bio && (
              <motion.section 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <User className="text-indigo-500" />
                  My Story
                </h2>
                <div className="prose prose-lg prose-indigo text-gray-600 max-w-none leading-relaxed">
                  {profile.bio.split("\n\n").map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </motion.section>
            )}

            {/* Work Experience */}
            {work_experiences?.length > 0 && (
              <motion.section 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-8 flex items-center gap-2">
                  <Briefcase className="text-indigo-500" />
                  Work Experience
                </h2>
                <div className="relative border-l-2 border-indigo-100 ml-3 md:ml-4 space-y-10 pl-6 md:pl-8">
                  {work_experiences.map((exp, i) => (
                    <div key={exp.id} className="relative">
                      {/* Timeline Dot */}
                      <span className="absolute -left-[35px] md:-left-[43px] top-1 w-5 h-5 rounded-full border-4 border-white bg-indigo-500 shadow-sm"></span>
                      
                      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                          <div>
                            <h3 className="text-xl font-bold text-gray-900">{exp.title}</h3>
                            <div className="flex items-center gap-2 mt-1 text-indigo-600 font-medium">
                              <Building size={16} />
                              {exp.company}
                              {exp.location && (
                                <span className="text-gray-500 text-sm flex items-center gap-1 before:content-['•'] before:mx-1">
                                  {exp.location}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="shrink-0 flex items-center gap-1.5 text-sm font-semibold text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                            <Calendar size={14} className="text-gray-400" />
                            {formatDateRange(exp.start_date, exp.end_date, exp.is_current)}
                          </div>
                        </div>
                        {exp.description && (
                          <p className="text-gray-600 leading-relaxed whitespace-pre-line text-sm md:text-base">
                            {exp.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}

            {/* Education */}
            {education?.length > 0 && (
              <motion.section 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-8 flex items-center gap-2">
                  <GraduationCap className="text-indigo-500" />
                  Education
                </h2>
                <div className="relative border-l-2 border-indigo-100 ml-3 md:ml-4 space-y-10 pl-6 md:pl-8">
                  {education.map((edu) => (
                    <div key={edu.id} className="relative">
                      {/* Timeline Dot */}
                      <span className="absolute -left-[35px] md:-left-[43px] top-1 w-5 h-5 rounded-full border-4 border-white bg-indigo-500 shadow-sm"></span>
                      
                      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-3">
                          <div>
                            <h3 className="text-xl font-bold text-gray-900">{edu.title}</h3>
                            <div className="flex items-center gap-2 mt-1 text-indigo-600 font-medium">
                              <Building size={16} />
                              {edu.company}
                            </div>
                          </div>
                          <div className="shrink-0 flex items-center gap-1.5 text-sm font-semibold text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                            <Calendar size={14} className="text-gray-400" />
                            {formatDateRange(edu.start_date, edu.end_date, edu.is_current)}
                          </div>
                        </div>
                        {edu.description && (
                          <p className="text-gray-600 leading-relaxed whitespace-pre-line text-sm md:text-base">
                            {edu.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}

          </div>

          {/* Sidebar Column */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Profile Card */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm sticky top-24"
            >
              <div className="flex flex-col items-center mb-6">
                {profile?.avatar_url ? (
                  <img 
                    src={profile.avatar_url} 
                    alt={profile.full_name} 
                    className="w-32 h-32 rounded-full object-cover mb-4 shadow-lg border-4 border-white"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-indigo-100 flex items-center justify-center mb-4 border-4 border-white shadow-lg">
                    <User size={48} className="text-indigo-400" />
                  </div>
                )}
                <h3 className="text-xl font-bold text-gray-900 text-center">{profile?.full_name}</h3>
                <p className="text-indigo-600 font-medium mt-1 text-center">{profile?.title}</p>
              </div>

              <div className="space-y-4 pt-6 border-t border-gray-100">
                {profile?.location && (
                  <div className="flex items-center gap-3 text-gray-600">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
                      <MapPin size={16} className="text-gray-400" />
                    </div>
                    <span className="text-sm font-medium">{profile.location}</span>
                  </div>
                )}
                
                {profile?.email && (
                  <a href={`mailto:${profile.email}`} className="flex items-center gap-3 text-gray-600 hover:text-indigo-600 transition-colors group">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 group-hover:bg-indigo-50 flex items-center justify-center shrink-0 transition-colors">
                      <Mail size={16} className="text-gray-400 group-hover:text-indigo-500" />
                    </div>
                    <span className="text-sm font-medium">{profile.email}</span>
                  </a>
                )}

                {/* CV Download */}
                {profile?.cv_url && (
                  <a 
                    href={profile.cv_url}
                    target="_blank"
                    rel="noopener noreferrer" 
                    className="flex items-center gap-3 text-gray-600 hover:text-indigo-600 transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gray-50 group-hover:bg-indigo-50 flex items-center justify-center shrink-0 transition-colors">
                      <FileText size={16} className="text-gray-400 group-hover:text-indigo-500" />
                    </div>
                    <span className="text-sm font-medium">Download Resume</span>
                    <Download size={14} className="ml-auto text-gray-300 group-hover:text-indigo-500" />
                  </a>
                )}
              </div>
            </motion.div>

          </div>
        </div>
      </div>
    </div>
  );
}
