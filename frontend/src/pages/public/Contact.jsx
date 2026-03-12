import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { usePublicProfile } from "../../hooks/useApi";
import api, { getErrorMessage } from "../../lib/api";
import { toast } from "react-hot-toast";
import { Mail, MapPin, Send, Loader2, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
  subject: z.string().min(3, "Subject must be at least 3 characters."),
  body: z.string().min(10, "Message must be at least 10 characters long."),
});

export default function Contact() {
  const { data: profileData } = usePublicProfile();
  const profile = profileData?.data;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true);
      await api.post("/public/contact", data);
      setIsSuccess(true);
      reset();
      toast.success("Message sent successfully!");
    } catch (error) {
      toast.error(getErrorMessage(error) || "Failed to send message.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-24">
      {/* Header */}
      <section className="bg-white border-b border-gray-100 pt-16 pb-12">
        <div className="container-custom max-w-4xl text-center">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6"
          >
            Get In Touch
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed"
          >
            Have a project in mind, looking for a developer, or just want to say hi? 
            Fill out the form below and I'll get back to you as soon as possible.
          </motion.p>
        </div>
      </section>

      <div className="container-custom max-w-5xl py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Contact Info Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-indigo-600 rounded-3xl p-8 text-white shadow-xl shadow-indigo-600/20 h-full flex flex-col relative overflow-hidden">
              <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white opacity-5 rounded-full blur-2xl"></div>
              <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl"></div>
              
              <h3 className="text-2xl font-bold mb-8 relative z-10">Contact Information</h3>
              
              <div className="space-y-8 relative z-10 flex-1">
                {profile?.email && (
                  <div className="flex items-start gap-4 group">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center shrink-0 group-hover:bg-white/20 transition-colors">
                      <Mail size={20} className="text-indigo-100" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-indigo-100 text-sm mb-1">Email</h4>
                      <a href={`mailto:${profile.email}`} className="text-white hover:underline block break-all">
                        {profile.email}
                      </a>
                    </div>
                  </div>
                )}
                
                {profile?.location && (
                  <div className="flex items-start gap-4 group">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center shrink-0 group-hover:bg-white/20 transition-colors">
                      <MapPin size={20} className="text-indigo-100" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-indigo-100 text-sm mb-1">Location</h4>
                      <p className="text-white">
                        {profile.location}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-gray-100 h-full">
              <AnimatePresence mode="wait">
                {isSuccess ? (
                  <motion.div 
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col items-center justify-center text-center h-full min-h-[400px]"
                  >
                    <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mb-6">
                      <CheckCircle2 size={40} />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">Message Sent!</h3>
                    <p className="text-gray-600 max-w-sm mb-8">
                      Thank you for reaching out. I've received your message and will respond to your email as soon as possible.
                    </p>
                    <button 
                      onClick={() => setIsSuccess(false)}
                      className="btn btn-outline"
                    >
                      Send another message
                    </button>
                  </motion.div>
                ) : (
                  <motion.form 
                    key="form"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    onSubmit={handleSubmit(onSubmit)} 
                    className="space-y-6"
                  >
                    <h3 className="text-2xl font-bold text-gray-900 mb-6">Send Me a Message</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Name */}
                      <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-gray-700">Your Name <span className="text-red-500">*</span></label>
                        <input
                          type="text"
                          {...register("name")}
                          className={`w-full px-4 py-3 rounded-xl border ${errors.name ? 'border-red-300 focus:bg-red-50 focus:ring-red-500' : 'border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500'} bg-gray-50 focus:bg-white transition-all`}
                          placeholder="John Doe"
                          disabled={isSubmitting}
                        />
                        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                      </div>

                      {/* Email */}
                      <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-gray-700">Your Email <span className="text-red-500">*</span></label>
                        <input
                          type="email"
                          {...register("email")}
                          className={`w-full px-4 py-3 rounded-xl border ${errors.email ? 'border-red-300 focus:bg-red-50 focus:ring-red-500' : 'border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500'} bg-gray-50 focus:bg-white transition-all`}
                          placeholder="john@example.com"
                          disabled={isSubmitting}
                        />
                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                      </div>
                    </div>

                    {/* Subject */}
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-gray-700">Subject <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        {...register("subject")}
                        className={`w-full px-4 py-3 rounded-xl border ${errors.subject ? 'border-red-300 focus:bg-red-50 focus:ring-red-500' : 'border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500'} bg-gray-50 focus:bg-white transition-all`}
                        placeholder="Project Inquiry"
                        disabled={isSubmitting}
                      />
                      {errors.subject && <p className="text-red-500 text-xs mt-1">{errors.subject.message}</p>}
                    </div>

                    {/* Message Body */}
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-gray-700">Message <span className="text-red-500">*</span></label>
                      <textarea
                        {...register("body")}
                        rows="6"
                        className={`w-full px-4 py-3 rounded-xl border ${errors.body ? 'border-red-300 focus:bg-red-50 focus:ring-red-500' : 'border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500'} bg-gray-50 focus:bg-white transition-all resize-none`}
                        placeholder="Hello, I'd like to talk about..."
                        disabled={isSubmitting}
                      ></textarea>
                      {errors.body && <p className="text-red-500 text-xs mt-1">{errors.body.message}</p>}
                    </div>

                    <div className="pt-2 text-right">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn btn-primary px-8 py-3.5 shadow-lg shadow-indigo-600/20 disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 size={18} className="animate-spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send size={18} />
                            Send Message
                          </>
                        )}
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
