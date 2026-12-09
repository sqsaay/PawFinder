import Image from "next/image";
import appIcon from "@/app/icon.svg";

export default function PawIcon({
    className = "h-5 w-5",
}: {
    className?: string;
}) {
    return (
        <Image
            src={appIcon}
            alt=""
            aria-hidden="true"
            className={`object-contain ${className}`}
        />
    );
}
