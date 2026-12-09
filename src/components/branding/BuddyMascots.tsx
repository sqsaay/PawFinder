import Image from "next/image";

type MascotProps = {
    className?: string;
    loading?: "eager" | "lazy";
};

/**
 * Friendly cocker spaniel mascot paired with a dark oval shadow base for the welcome card.
 */
export function FriendlyDogBurrow({
    className = "h-48 w-48",
    loading = "eager",
}: MascotProps) {
    return (
        <div
            aria-hidden="true"
            className={`relative flex flex-col items-center justify-end ${className}`}
        >
            <Image
                src="/images/cocker-spaniel.png"
                alt=""
                width={176}
                height={188}
                loading={loading}
                className="mascot-float relative z-10 h-[86%] w-[86%] object-contain drop-shadow-[0_10px_14px_rgba(15,23,42,0.14)]"
            />
            <div className="-mt-4 h-7 w-[82%] rounded-[50%] bg-foreground shadow-sm" />
        </div>
    );
}

/**
 * Smiling dobermann with green bandana for the dual-action and sign-in cards.
 */
export function YarnCatIllustration({
    className = "h-36 w-52",
    loading = "lazy",
}: MascotProps) {
    return (
        <div
            aria-hidden="true"
            className={`relative flex items-center justify-center ${className}`}
        >
            <Image
                src="/images/dobermann.png"
                alt=""
                width={184}
                height={184}
                loading={loading}
                className="h-full w-full object-contain drop-shadow-[0_12px_14px_rgba(15,23,42,0.12)]"
            />
        </div>
    );
}

/**
 * Fluffy golden chow-chow peeking over the top edge of the story cards.
 */
export function GrumpyCatPeeking({
    className = "h-36 w-44",
    loading = "lazy",
}: MascotProps) {
    return (
        <div
            aria-hidden="true"
            className={`relative flex items-end justify-center ${className}`}
        >
            <Image
                src="/images/chow-chow.png"
                alt=""
                width={175}
                height={169}
                loading={loading}
                className="h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(15,23,42,0.12)]"
            />
        </div>
    );
}

/**
 * Smiling husky mascot for prompt, speech-bubble, and inbox cards.
 */
export function ScarfDogPrompt({
    className = "h-32 w-32",
    loading = "lazy",
}: MascotProps) {
    return (
        <div
            aria-hidden="true"
            className={`relative flex items-center justify-center ${className}`}
        >
            <Image
                src="/images/husky.png"
                alt=""
                width={191}
                height={182}
                loading={loading}
                className="h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(15,23,42,0.12)]"
            />
        </div>
    );
}

/**
 * Friendly schnauzer peeking from the right side of form cards.
 */
export function PeekingCatSide({
    className = "h-28 w-24",
    loading = "lazy",
}: MascotProps) {
    return (
        <div
            aria-hidden="true"
            className={`relative flex items-center justify-center ${className}`}
        >
            <Image
                src="/images/schnauzer.png"
                alt=""
                width={151}
                height={182}
                loading={loading}
                className="h-full w-full object-contain drop-shadow-[0_8px_12px_rgba(15,23,42,0.14)]"
            />
        </div>
    );
}

/**
 * Fluffy cream samoyed mascot for reports and account empty states.
 */
export function SamoyedMascot({
    className = "h-36 w-36",
    loading = "lazy",
}: MascotProps) {
    return (
        <div
            aria-hidden="true"
            className={`relative flex items-center justify-center ${className}`}
        >
            <Image
                src="/images/samoyedo.png"
                alt=""
                width={163}
                height={173}
                loading={loading}
                className="h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(15,23,42,0.12)]"
            />
        </div>
    );
}
