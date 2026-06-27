"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { ArrowLeft, Save, Loader2, Image, Upload } from "lucide-react";

export default function NewCoursePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file.");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "thumbnails");

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setThumbnailUrl(data.url);
      toast.success("Thumbnail uploaded successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to upload thumbnail.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) {
      toast.error("Title and description are required.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          thumbnailUrl: thumbnailUrl || null,
        }),
      });

      if (!res.ok) throw new Error("Failed to create course");
      const data = await res.json();
      toast.success("Course created successfully!");
      router.push(`/admin/courses/${data.id}`);
    } catch (error) {
      console.error(error);
      toast.error("Failed to create course.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin"
          className="p-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-900 rounded-xl transition-all shadow-sm"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Create Course</h1>
          <p className="text-slate-500 mt-1 text-sm">Add a new English Speaking course to the database.</p>
        </div>
      </div>

      {/* Main Creation Card Form */}
      <div className="bg-white border border-slate-200 rounded-3xl p-8 max-w-2xl shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Course Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Master Daily Conversation English"
              className="w-full px-4 py-3 bg-white border border-slate-200 focus:border-blue-500 focus:ring-0 rounded-2xl text-slate-900 transition-all text-sm placeholder-slate-400 shadow-sm"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a detailed description of what students will learn..."
              className="w-full px-4 py-3 bg-white border border-slate-200 focus:border-blue-500 focus:ring-0 rounded-2xl text-slate-900 transition-all text-sm min-h-[120px] placeholder-slate-400 shadow-sm"
              required
            />
          </div>

          {/* Thumbnail Image Picker */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Thumbnail Image</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
              
              <div className="aspect-video w-full bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-200 overflow-hidden relative shadow-inner">
                {thumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumbnailUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <Image className="w-10 h-10 text-slate-300" />
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xs text-slate-500 leading-relaxed">
                  Upload an image for the course card. We recommend a 16:9 aspect ratio image (e.g. 1920x1080).
                </p>
                
                <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-slate-900 rounded-xl text-xs font-semibold cursor-pointer transition-all active:scale-[0.98] shadow-sm">
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 text-slate-500" />
                      Choose Image
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnailUpload}
                    disabled={isUploading}
                    className="hidden"
                  />
                </label>
              </div>

            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl text-sm transition-all active:scale-[0.98] shadow-md shadow-blue-500/10"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  Creating Course...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 text-white" />
                  Create Course
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
