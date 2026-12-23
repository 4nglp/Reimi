import Image from "next/image";

const Cover = ({ src, sizes, small = false, priority = false, className = "" }) => (
  <span className={`cover ${className}`}>
    {src && (
      <Image
        // MangaDex also serves a 256px version, plenty for thumbnails
        src={small ? src.replace(/\.512\.jpg$/, ".256.jpg") : src}
        // Always shown next to the title, so the image itself is decorative
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
    )}
  </span>
);

export default Cover;
