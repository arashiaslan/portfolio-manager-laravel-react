import { usePublicSkills } from "../../hooks/useApi";
import { Code2, Server, Database, Paintbrush, MonitorSmartphone, Settings } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Helper to map category names to icons
const getCategoryIcon = (category) => {
  const c = category.toLowerCase();
  if (c.includes("frontend") || c.includes("ui") || c.includes("design")) return <Paintbrush size={20} />;
  if (c.includes("backend") || c.includes("api") || c.includes("server")) return <Server size={20} />;
  if (c.includes("database") || c.includes("storage") || c.includes("sql")) return <Database size={20} />;
  if (c.includes("mobile") || c.includes("app")) return <MonitorSmartphone size={20} />;
  if (c.includes("tool") || c.includes("devops") || c.includes("infrastructure")) return <Settings size={20} />;
  return <Code2 size={20} />;
};

export default function Skills() {
  const { data, isLoading, isError } = usePublicSkills({ grouped: true });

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
        <p className="text-gray-600">Failed to load skills data.</p>
      </div>
    );
  }

  const groupedSkills = data.data; // Object where keys are categories, values are arrays of skills
  const categories = Object.keys(groupedSkills).sort();

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <section className="bg-white border-b border-gray-100 pt-16 pb-12">
        <div className="container-custom text-center max-w-3xl">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6"
          >
            My Toolbox
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-gray-600 leading-relaxed"
          >
            A comprehensive list of the technologies, frameworks, and tools I use to build digital solutions.
          </motion.p>
        </div>
      </section>

      <div className="container-custom py-16">
        {categories.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-2">No skills listed yet</h3>
            <p className="text-gray-500">Check back later for updates.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            <AnimatePresence>
              {categories.map((category, idx) => (
                <motion.div 
                  key={category}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                  className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8"
                >
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-inner">
                      {getCategoryIcon(category)}
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 capitalize">{category}</h2>
                      <p className="text-sm font-medium text-gray-500">{groupedSkills[category].length} Skills</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
                    {groupedSkills[category].map((skill, sIdx) => (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ delay: (idx * 0.1) + (sIdx * 0.05) }}
                        viewport={{ once: true }}
                        key={skill.id}
                        className="group flex flex-col items-center p-4 rounded-2xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all text-center cursor-default"
                      >
                        <div className="w-14 h-14 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:shadow-md transition-all duration-300">
                          {skill.icon_url ? (
                            <img src={skill.icon_url} alt={skill.name} className="w-8 h-8 object-contain" />
                          ) : (
                            <div className="w-8 h-8 rounded bg-gradient-to-br from-indigo-100 to-violet-100 border border-indigo-200" />
                          )}
                        </div>
                        <h3 className="font-semibold text-gray-800 text-sm">{skill.name}</h3>
                        <p className="text-xs text-gray-400 font-medium capitalize mt-1">{skill.level}</p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
