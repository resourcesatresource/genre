import React, { useEffect, useState } from "react";
import "./styles.css";

type AvatarSize = "sm" | "md" | "lg" | number;

const SIZE_MAP: Record<Exclude<AvatarSize, number>, number> = {
  sm: 32,
  md: 64,
  lg: 112,
};

interface AvatarProps {
  src?: string | null;
  name?: string;
  alt?: string;
  size?: AvatarSize;
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({
  src,
  name = "",
  alt,
  size = "md",
  className = "",
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const pixelSize = typeof size === "number" ? size : SIZE_MAP[size];
  const initial = (name.trim().slice(0, 1) || "U").toUpperCase();
  const fontSize = Math.max(12, Math.round(pixelSize * 0.4));

  return (
    <div
      className={`genre-avatar border border-secondary-subtle bg-primary-subtle text-primary-emphasis ${className}`.trim()}
      style={{ width: pixelSize, height: pixelSize }}
    >
      {src && !hasError ? (
        <img
          src={src}
          alt={alt || name || "Profile avatar"}
          className="genre-avatar-img"
          onError={() => setHasError(true)}
        />
      ) : (
        <span
          className="genre-avatar-fallback"
          style={{ fontSize }}
          aria-label={alt || name || "Profile avatar"}
        >
          {initial}
        </span>
      )}
    </div>
  );
};

export default Avatar;
