import type { Course } from "@/data/courses";

interface Props {
  course: Pick<Course, "monogram" | "accent" | "title">;
  size?: "sm" | "md" | "lg";
}

const sizes = {
  sm: "h-9 w-9 rounded-lg text-[11px]",
  md: "h-12 w-12 rounded-xl text-sm",
  lg: "h-16 w-16 rounded-2xl text-lg",
};

/** Colored monogram tile used as each language's logo. */
export function CourseBadge({ course, size = "md" }: Props) {
  return (
    <span
      aria-hidden
      className={`inline-grid shrink-0 place-items-center font-bold text-white shadow-lg ${sizes[size]}`}
      style={{
        background: `linear-gradient(135deg, ${course.accent}, ${course.accent}99)`,
        boxShadow: `0 8px 20px -6px ${course.accent}66`,
      }}
    >
      {course.monogram}
    </span>
  );
}