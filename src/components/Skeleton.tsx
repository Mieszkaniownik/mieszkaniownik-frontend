type SkeletonVariant = "rectangular" | "circular" | "text";
type SkeletonAnimation = "pulse" | "wave" | "none";

interface SkeletonProps {
  className?: string;
  variant?: SkeletonVariant;
  animation?: SkeletonAnimation;
}

function Skeleton({
  className = "",
  variant = "rectangular",
  animation = "pulse",
}: SkeletonProps) {
  const baseClasses = "bg-gray-200";

  const variantClasses: Record<SkeletonVariant, string> = {
    rectangular: "",
    circular: "rounded-full",
    text: " h-4",
  };

  const animationClasses: Record<SkeletonAnimation, string> = {
    pulse: "animate-pulse",
    wave: "animate-shimmer",
    none: "",
  };

  return (
    <div
      className={`${baseClasses} ${variantClasses[variant]} ${animationClasses[animation]} ${className}`}
    />
  );
}

export default Skeleton;
