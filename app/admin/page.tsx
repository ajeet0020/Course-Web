"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Plus, BookOpen, Trash2, Edit, Loader2 } from "lucide-react";

interface Lesson {
  id: string;
}

interface Course {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  createdAt: string;
  lessons: Lesson[];
}

export default function AdminPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCourses = async () => {
    try {
      const res = await fetch("/api/admin/courses");
      if (!res.ok) throw new Error("Failed to load courses");
      const data = await res.json();
      setCourses(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load courses.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleDeleteCourse = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete course "${title}"?`)) return;

    try {
      const res = await fetch(`/api/admin/courses/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Delete failed");
      toast.success("Course deleted successfully!");
      fetchCourses();
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete course.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-sm font-semibold">Loading courses...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Course Management</h1>
          <p className="text-slate-500 mt-1 text-sm">Create, edit, and organize courses for English Speaking students.</p>
        </div>
        <Link
          href="/admin/courses/new"
          className="inline-flex items-center gap-1.5 px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-2xl active:scale-[0.98] transition-all shadow-md shadow-blue-500/10 shrink-0 self-start sm:self-center"
        >
          <Plus className="w-4 h-4 text-white" />
          Create New Course
        </Link>
      </div>

      {/* Courses List */}
      {courses.length === 0 ? (
        <div className="border border-dashed border-slate-350 rounded-3xl p-16 text-center bg-white shadow-sm">
          <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold mb-1 text-slate-800">No courses created yet</h3>
          <p className="text-slate-500 text-sm max-w-sm mx-auto mb-6">
            Get started by creating your very first English Speaking course.
          </p>
          <Link
            href="/admin/courses/new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 text-white" />
            Create Course
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="group bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-slate-350 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              {/* Thumbnail header */}
              <div className="aspect-video w-full bg-slate-100 relative overflow-hidden flex items-center justify-center border-b border-slate-200">
                {course.thumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-[1.01] transition-all duration-500"
                  />
                ) : (
                  <BookOpen className="w-10 h-10 text-slate-300" />
                )}
                <div className="absolute inset-0 bg-slate-900/5 group-hover:bg-transparent transition-all" />
              </div>

              {/* Course details */}
              <div className="p-6 flex-grow space-y-2">
                <h3 className="font-bold text-lg text-slate-850 line-clamp-1 group-hover:text-blue-600 transition-colors">
                  {course.title}
                </h3>
                <p className="text-slate-500 text-sm line-clamp-2 leading-relaxed">
                  {course.description}
                </p>
              </div>

              {/* Stats & Actions Footer */}
              <div className="px-6 pb-6 pt-3 border-t border-slate-100 flex items-center justify-between gap-4">
                <span className="text-xs font-bold text-slate-450">
                  {course.lessons.length} Lesson(s)
                </span>
                
                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/courses/${course.id}`}
                    className="inline-flex items-center gap-1 px-3 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-100 text-blue-600 hover:text-blue-700 text-xs font-bold rounded-xl transition-all shadow-sm"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDeleteCourse(course.id, course.title)}
                    className="inline-flex items-center gap-1 px-3 py-2 bg-red-50 hover:bg-red-100 border border-red-100 text-red-600 hover:text-red-700 text-xs font-bold rounded-xl transition-all shadow-sm"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
