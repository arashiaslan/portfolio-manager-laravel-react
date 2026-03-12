import { usePublicResume } from "../../hooks/useApi";
import { format, parseISO } from "date-fns";
import { motion } from "framer-motion";
import { Briefcase, GraduationCap, Download, Eye, Building, Calendar, Code2 } from "lucide-react";

export default function Resume() {
  const { data, isLoading, isError } = usePublicResume();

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
        <p className="text-gray-600">Failed to load resume data.</p>
      </div>
    );
  }

  const { profile, work, education, skills } = data.data;

  const formatDateRange = (start, end, isCurrent) => {
    if (!start) return "";
    const startDate = format(parseISO(start), "MMM yyyy");
    if (isCurrent) return `${startDate} — Present`;
    if (!end) return startDate;
    return `${startDate} — ${format(parseISO(end), "MMM yyyy")}`;
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-24">
      {/* Header */}
      <section className="bg-white border-b border-gray-100 pt-16 pb-12">
        <div className="container-custom max-w-4xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <motion.h1 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-3"
            >
              Resume
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-lg text-gray-600"
            >
              My professional journey and qualifications.
            </motion.p>
          </div>
          
          {profile?.cv_url && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <a 
                href={profile.cv_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="btn btn-primary shadow-lg shadow-indigo-600/20 px-6 py-3"
              >
                <Download size={18} />
                Download PDF
              </a>
            </motion.div>
          )}
        </div>
      </section>

      <div className="container-custom max-w-4xl py-16">
        <div className="space-y-16">
          
          {/* Work Experience */}
          <section>
            <div className="flex items-center gap-3 mb-10">
              <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
                <Briefcase size={24} />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 border-b-2 border-transparent hover:border-indigo-600 transition-colors cursor-default">Professional Experience</h2>
            </div>
            
            <div className="space-y-8 pl-6 border-l-2 border-indigo-100 relative">
              {work?.map((exp, idx) => (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  key={exp.id} 
                  className="relative"
                >
                  <div className="absolute -left-[35px] top-6 w-4 h-4 rounded-full bg-white border-4 border-indigo-600 shadow-sm" />
                  
                  <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900">{exp.title}</h3>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-gray-600 font-medium">
                          <span className="flex items-center gap-1.5 text-indigo-700">
                            <Building size={16} />
                            {exp.company}
                          </span>
                          {exp.location && (
                            <span className="text-sm border-l border-gray-300 pl-4">{exp.location}</span>
                          )}
                        </div>
                      </div>
                      <div className="shrink-0 pt-1 md:pt-0">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-sm font-semibold text-gray-600">
                          <Calendar size={14} />
                          {formatDateRange(exp.start_date, exp.end_date, exp.is_current)}
                        </span>
                      </div>
                    </div>
                    
                    {exp.description && (
                      <div className="prose prose-sm md:prose-base max-w-none text-gray-600 mt-6 pt-6 border-t border-gray-100 whitespace-pre-line leading-relaxed">
                        {exp.description}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Education */}
          <section>
            <div className="flex items-center gap-3 mb-10">
              <div className="w-12 h-12 rounded-xl bg-violet-600 text-white flex items-center justify-center shadow-md">
                <GraduationCap size={24} />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 border-b-2 border-transparent hover:border-violet-600 transition-colors cursor-default">Education</h2>
            </div>
            
            <div className="space-y-8 pl-6 border-l-2 border-violet-100 relative">
              {education?.map((edu, idx) => (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  key={edu.id} 
                  className="relative"
                >
                  <div className="absolute -left-[35px] top-6 w-4 h-4 rounded-full bg-white border-4 border-violet-600 shadow-sm" />
                  
                  <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900">{edu.title}</h3>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-gray-600 font-medium">
                          <span className="flex items-center gap-1.5 text-violet-700">
                            <Building size={16} />
                            {edu.company}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0 pt-1 md:pt-0">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-sm font-semibold text-gray-600">
                          <Calendar size={14} />
                          {formatDateRange(edu.start_date, edu.end_date, edu.is_current)}
                        </span>
                      </div>
                    </div>
                    
                    {edu.description && (
                      <div className="text-gray-600 mt-4 leading-relaxed text-sm md:text-base whitespace-pre-line">
                        {edu.description}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Core Skills (Compact) */}
          <section>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-xl bg-gray-900 text-white flex items-center justify-center shadow-md">
                <Code2 size={24} />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 border-b-2 border-transparent hover:border-gray-900 transition-colors cursor-default">Summary of Skills</h2>
            </div>
            
            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm flex flex-wrap gap-2.5">
              {skills?.map((skill, i) => (
                <motion.span 
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.02 }}
                  key={skill.id} 
                  className="px-4 py-2 bg-gray-50 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 transition-colors cursor-default"
                >
                  {skill.name}
                </motion.span>
              ))}
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
