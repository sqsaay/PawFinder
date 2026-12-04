import Image from "next/image";

export default function PetIllustration({
    className = "w-full",
    loading = "lazy",
}: {
    className?: string;
    loading?: "eager" | "lazy";
}) {
    return (
        <Image
            src="/images/dog.webp"
            alt=""
            width={626}
            height={626}
            loading={loading}
            sizes="(max-width: 640px) 100vw, 320px"
            className={`${className} mascot-float`}
        />
    );
}
