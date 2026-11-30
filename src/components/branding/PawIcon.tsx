export default function PawIcon({
    className = "h-5 w-5",
}: {
    className?: string;
}) {
    return (
        <svg aria-hidden="true" className={className} viewBox="0 0 32 32">
            <g fill="#059669">
                <ellipse
                    cx="6.8"
                    cy="13.2"
                    rx="3"
                    ry="4.5"
                    transform="rotate(-20 6.8 13.2)"
                />
                <ellipse cx="12.4" cy="7.7" rx="3.1" ry="4.5" />
                <ellipse cx="19.6" cy="7.7" rx="3.1" ry="4.5" />
                <ellipse
                    cx="25.2"
                    cy="13.2"
                    rx="3"
                    ry="4.5"
                    transform="rotate(20 25.2 13.2)"
                />
                <path
                    fillRule="evenodd"
                    d="M16 14.5c-4.4 0-7.4 3.3-8.8 7.1-1.7 4.6 1.1 7.4 5 7.1 1.6-.1 2.7-.9 3.8-.9s2.2.8 3.8.9c3.9.3 6.7-2.5 5-7.1-1.4-3.8-4.4-7.1-8.8-7.1Zm0 10.7c-2.6-1.7-4.4-3.7-4.4-5.8 0-1.5 1-2.6 2.5-2.6.9 0 1.6.5 2.2 1.3.6-.8 1.3-1.3 2.2-1.3 1.5 0 2.5 1.1 2.5 2.6 0 2.1-1.8 4.1-4.4 5.8Z"
                />
            </g>
        </svg>
    );
}
