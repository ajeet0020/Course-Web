"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { 
  ArrowLeft, Save, Loader2, Image, Upload, Plus, 
  Trash2, Edit, ChevronUp, ChevronDown, Video, Play, FileVideo
} from "lucide-react";

interface Lesson {
  id: string;
  title: string;
  videoUrl: string | null;
  order: number;
}

interface Course {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  lessons: Lesson[];
}

export default function CourseDetailAdminPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  
  // Course State
  const [course, setCourse] = useState<Course | null>(null);
  const [courseTitle, setCourseTitle] = useState("");
  const [courseDescription, setCourseDescription] = useState("");
  const [courseThumbnail, setCourseThumbnail] = useState("");
  const [isCourseUploading, setIsCourseUploading] = useState(false);
  const [isCourseSaving, setIsCourseSaving] = useState(false);
  
  // Page States
  const [isLoading, setIsLoading] = useState(true);

  // Lesson creation State
  const [isAddingLesson, setIsAddingLesson] = useState(false);
  const [newLessonTitle, setNewLessonTitle] = useState("");
  const [newLessonVideoUrl, setNewLessonVideoUrl] = useState("");
  const [isLessonUploading, setIsLessonUploading] = useState(false);
  const [isLessonSaving, setIsLessonSaving] = useState(false);

  // Lesson editing State
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [editLessonTitle, setEditLessonTitle] = useState("");
  const [editLessonVideoUrl, setEditLessonVideoUrl] = useState("");
  const [isLessonEditUploading, setIsLessonEditUploading] = useState(false);
  const [isLessonUpdating, setIsLessonUpdating] = useState(false);

  const fetchCourseDetails = async () => {
    try {
      const res = await fetch(`/api/admin/courses/${params.id}`);
      if (!res.ok) throw new Error("Failed to load course details");
      const data = await res.json();
      setCourse(data);
      setCourseTitle(data.title);
      setCourseDescription(data.description);
      setCourseThumbnail(data.thumbnailUrl || "");
    } catch (error) {
      console.error(error);
      toast.error("Failed to load course.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseDetails();
  }, [params.id]);

  // Course Update
  const handleCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle || !courseDescription) {
      toast.error("Title and description are required.");
      return;
    }

    setIsCourseSaving(true);
    try {
      const res = await fetch(`/api/admin/courses/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: courseTitle,
          description: courseDescription,
          thumbnailUrl: courseThumbnail || null,
        }),
      });

      if (!res.ok) throw new Error("Failed to update course");
      toast.success("Course details updated successfully!");
      fetchCourseDetails();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update course.");
    } finally {
      setIsCourseSaving(false);
    }
  };

  const handleCourseThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file.");
      return;
    }

    setIsCourseUploading(true);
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
      setCourseThumbnail(data.url);
      toast.success("Thumbnail uploaded!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to upload thumbnail.");
    } finally {
      setIsCourseUploading(false);
    }
  };

  // Lesson Add
  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLessonTitle) {
      toast.error("Lesson title is required.");
      return;
    }

    setIsLessonSaving(true);
    try {
      const res = await fetch("/api/admin/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: params.id,
          title: newLessonTitle,
          videoUrl: newLessonVideoUrl || null,
        }),
      });

      if (!res.ok) throw new Error("Failed to create lesson");
      toast.success("Lesson added successfully!");
      setNewLessonTitle("");
      setNewLessonVideoUrl("");
      setIsAddingLesson(false);
      fetchCourseDetails();
    } catch (error) {
      console.error(error);
      toast.error("Failed to add lesson.");
    } finally {
      setIsLessonSaving(false);
    }
  };

  const handleNewLessonVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      toast.error("Please upload a video file (MP4, WebM, etc).");
      return;
    }

    setIsLessonUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "videos");

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setNewLessonVideoUrl(data.url);
      toast.success("Lesson video uploaded!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to upload video.");
    } finally {
      setIsLessonUploading(false);
    }
  };

  // Lesson Update
  const startEditLesson = (lesson: Lesson) => {
    setEditingLessonId(lesson.id);
    setEditLessonTitle(lesson.title);
    setEditLessonVideoUrl(lesson.videoUrl || "");
  };

  const handleUpdateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editLessonTitle) {
      toast.error("Lesson title is required.");
      return;
    }

    setIsLessonUpdating(true);
    try {
      const res = await fetch(`/api/admin/lessons/${editingLessonId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editLessonTitle,
          videoUrl: editLessonVideoUrl || null,
        }),
      });

      if (!res.ok) throw new Error("Failed to update lesson");
      toast.success("Lesson updated!");
      setEditingLessonId(null);
      fetchCourseDetails();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update lesson.");
    } finally {
      setIsLessonUpdating(false);
    }
  };

  const handleEditLessonVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      toast.error("Please upload a video file.");
      return;
    }

    setIsLessonEditUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "videos");

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setEditLessonVideoUrl(data.url);
      toast.success("Lesson video updated!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to upload video.");
    } finally {
      setIsLessonEditUploading(false);
    }
  };

  // Lesson Delete
  const handleDeleteLesson = async (lessonId: string, title: string) => {
    if (!confirm(`Are you sure you want to delete lesson "${title}"?`)) return;

    try {
      const res = await fetch(`/api/admin/lessons/${lessonId}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete lesson");
      toast.success("Lesson deleted.");
      fetchCourseDetails();
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete lesson.");
    }
  };

  // Reordering
  const handleReorder = async (currentIndex: number, direction: "up" | "down") => {
    if (!course) return;
    const lessons = [...course.lessons];
    const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex < 0 || targetIndex >= lessons.length) return;

    const currentLesson = lessons[currentIndex];
    const targetLesson = lessons[targetIndex];

    try {
      const update1 = fetch(`/api/admin/lessons/${currentLesson.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: targetLesson.order }),
      });

      const update2 = fetch(`/api/admin/lessons/${targetLesson.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: currentLesson.order }),
      });

      const [res1, res2] = await Promise.all([update1, update2]);

      if (!res1.ok || !res2.ok) throw new Error("Reorder failed");

      toast.success("Lesson order updated!");
      fetchCourseDetails();
    } catch (error) {
      console.error(error);
      toast.error("Failed to reorder lessons.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-sm">Loading course details...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-slate-900">Course not found.</h2>
        <Link href="/admin" className="text-blue-600 hover:underline mt-4 inline-block">Back to dashboard</Link>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Title Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin"
          className="p-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-900 rounded-xl transition-all shadow-sm"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Edit Course</h1>
          <p className="text-slate-500 mt-1 text-sm">Update details, upload videos, and organize your lessons.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Side: Course Settings Form */}
        <div className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 pb-3 border-b border-slate-100">Course Info</h2>
          
          <form onSubmit={handleCourseSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Course Title</label>
              <input
                type="text"
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-blue-500 transition-all text-sm shadow-sm"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</label>
              <textarea
                value={courseDescription}
                onChange={(e) => setCourseDescription(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-blue-500 transition-all text-sm min-h-[100px] resize-y shadow-sm"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Thumbnail</label>
              <div className="space-y-3">
                <div className="aspect-video w-full bg-slate-50 rounded-xl flex items-center justify-center border border-slate-200 overflow-hidden relative shadow-inner">
                  {courseThumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={courseThumbnail} alt="Thumbnail" className="w-full h-full object-cover" />
                  ) : (
                    <Image className="w-8 h-8 text-slate-300" />
                  )}
                </div>
                
                <label className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-slate-900 rounded-xl text-xs font-semibold cursor-pointer transition-all active:scale-[0.98] shadow-sm">
                  {isCourseUploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                      Uploading Image...
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      Change Image
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCourseThumbnailUpload}
                    disabled={isCourseUploading}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={isCourseSaving}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 mt-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-sm shadow-md shadow-blue-500/10 active:scale-[0.98] transition-all"
            >
              {isCourseSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 text-white" />
                  Save Changes
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Side: Lessons List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Lessons ({course.lessons.length})</h2>
            {!isAddingLesson && !editingLessonId && (
              <button
                onClick={() => setIsAddingLesson(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl active:scale-[0.98] transition-all shadow-md shadow-blue-500/10"
              >
                <Plus className="w-4 h-4 text-white" />
                Add Lesson
              </button>
            )}
          </div>

          {/* Add Lesson Card */}
          {isAddingLesson && (
            <form onSubmit={handleAddLesson} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm">
              <h3 className="font-bold text-slate-800 text-sm">Add New Lesson</h3>
              
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs text-slate-500 font-medium">Lesson Title</label>
                  <input
                    type="text"
                    value={newLessonTitle}
                    onChange={(e) => setNewLessonTitle(e.target.value)}
                    placeholder="e.g. Introduction to Spoken English"
                    className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-all text-sm shadow-sm"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-500 font-medium">Video File (Supabase Storage)</label>
                  <div className="flex flex-col sm:flex-row items-center gap-4 p-4 border border-slate-200 bg-slate-50 rounded-xl">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center border border-slate-200 shadow-sm">
                        <Video className="w-4.5 h-4.5 text-blue-600" />
                      </div>
                      <span className="text-xs text-slate-500 max-w-[200px] truncate">
                        {newLessonVideoUrl ? "Video Selected (Ready)" : "No video uploaded"}
                      </span>
                    </div>

                    <label className="sm:ml-auto inline-flex items-center gap-2 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-slate-950 rounded-lg text-xs font-semibold cursor-pointer transition-all active:scale-[0.98] shadow-sm">
                      {isLessonUploading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                          Uploading Video...
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5 text-slate-500" />
                          Upload MP4/WebM
                        </>
                      )}
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleNewLessonVideoUpload}
                        disabled={isLessonUploading}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddingLesson(false)}
                  className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-650 hover:text-slate-900 text-xs font-semibold rounded-lg transition-all shadow-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLessonSaving || isLessonUploading}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-all disabled:opacity-50 shadow-sm"
                >
                  {isLessonSaving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                      Adding...
                    </>
                  ) : (
                    "Save Lesson"
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Edit Lesson Card */}
          {editingLessonId && (
            <form onSubmit={handleUpdateLesson} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm">
              <h3 className="font-bold text-slate-800 text-sm">Edit Lesson</h3>
              
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs text-slate-500 font-medium">Lesson Title</label>
                  <input
                    type="text"
                    value={editLessonTitle}
                    onChange={(e) => setEditLessonTitle(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-blue-500 transition-all text-sm shadow-sm"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-500 font-medium">Lesson Video (Supabase Storage)</label>
                  <div className="flex flex-col sm:flex-row items-center gap-4 p-4 border border-slate-200 bg-slate-50 rounded-xl">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center border border-slate-200 shadow-sm">
                        <FileVideo className="w-4.5 h-4.5 text-blue-600" />
                      </div>
                      <span className="text-xs text-slate-500 max-w-[200px] truncate">
                        {editLessonVideoUrl ? "Video Selected (Ready)" : "No video uploaded"}
                      </span>
                    </div>

                    <label className="sm:ml-auto inline-flex items-center gap-2 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-slate-950 rounded-lg text-xs font-semibold cursor-pointer transition-all active:scale-[0.98] shadow-sm">
                      {isLessonEditUploading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                          Uploading Video...
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5 text-slate-500" />
                          Replace Video
                        </>
                      )}
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleEditLessonVideoUpload}
                        disabled={isLessonEditUploading}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingLessonId(null)}
                  className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-650 hover:text-slate-900 text-xs font-semibold rounded-lg transition-all shadow-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLessonUpdating || isLessonEditUploading}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-all disabled:opacity-50 shadow-sm"
                >
                  {isLessonUpdating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                      Updating...
                    </>
                  ) : (
                    "Update Lesson"
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Lessons List */}
          {course.lessons.length === 0 ? (
            <div className="border border-slate-200 rounded-2xl p-12 text-center bg-white shadow-sm">
              <Play className="w-10 h-10 text-slate-350 mx-auto mb-4" />
              <h4 className="font-bold text-slate-400 mb-1">No lessons added to this course yet</h4>
              <p className="text-slate-500 text-xs">Click the Add Lesson button above to create lessons.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {course.lessons.map((lesson, index) => (
                <div
                  key={lesson.id}
                  className="flex items-center justify-between p-4 bg-white border border-slate-200 hover:border-slate-300 rounded-xl transition-all gap-4 shadow-sm"
                >
                  {/* Info */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center font-bold text-sm text-slate-500 shrink-0">
                      {index + 1}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-800 text-sm truncate">{lesson.title}</h4>
                      <p className="text-slate-500 text-xs mt-0.5 truncate flex items-center gap-1.5">
                        {lesson.videoUrl ? (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                            Video Ready
                          </>
                        ) : (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-350"></span>
                            No video uploaded
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center gap-3 shrink-0">
                    {/* Reordering Controls */}
                    <div className="flex items-center bg-white border border-slate-200 rounded-lg shadow-sm">
                      <button
                        onClick={() => handleReorder(index, "up")}
                        disabled={index === 0}
                        className="p-1.5 text-slate-400 hover:text-blue-600 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                        title="Move Up"
                      >
                        <ChevronUp className="w-4 h-4" />
                      </button>
                      <span className="w-[1px] h-4 bg-slate-200"></span>
                      <button
                        onClick={() => handleReorder(index, "down")}
                        disabled={index === course.lessons.length - 1}
                        className="p-1.5 text-slate-400 hover:text-blue-600 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                        title="Move Down"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => startEditLesson(lesson)}
                        className="p-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-blue-650 rounded-lg transition-all shadow-sm"
                        title="Edit lesson details"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteLesson(lesson.id, lesson.title)}
                        className="p-2 bg-white hover:bg-slate-55 border border-slate-200 text-slate-500 hover:text-red-600 rounded-lg transition-all shadow-sm"
                        title="Delete lesson"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
