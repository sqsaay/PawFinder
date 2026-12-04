import Link from "next/link";
import { usePathname } from "next/navigation";
import MobileMenu from "./MobileMenu";

const links = [
    { href: "/", label: "Home" },
    { href: "/missing", label: "Missing pets" },
    { href: "/spotted", label: "Spotted & in care" },
    { href: "/dashboard", label: "Dashboard" },
    { href: "/login", label: "Sign in" },
    { href: "/register", label: "Create account" },
];

// Styles for navigation links
// It is easier to read when separated from the component logic and easier to maintain
const linkStyles =
    "block min-h-11 rounded-xl px-4 py-3 text-sm font-semibold transition-all focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";
const activeLinkStyles =
    "bg-brand-soft text-brand shadow-sm ring-1 ring-inset ring-teal-700/15";
const inactiveLinkStyles =
    "text-muted hover:translate-x-0.5 hover:bg-slate-50 hover:text-foreground";

export default function NavLinks() {
    const pathname = usePathname();

    return (
        <MobileMenu>
            <ul className="flex flex-col gap-1.5">
                {links.map(({ href, label }) => {
                    // if the current pathname matches the link href, mark it as active. Or if the link is not the root, check if the pathname starts with the link href.
                    const isActive =
                        pathname === href ||
                        (href !== "/" && pathname.startsWith(`${href}/`));

                    return (
                        // key is a unique identifier for each link, using the href as it is unique
                        <li key={href}>
                            {/* for the aria-current attribute, set it to "page" if the link is active, otherwise undefined. This helps assistive technologies understand which page is currently active. */}
                            {/* for the className attribute, check if the link is active and apply the appropriate styles */}
                            <Link
                                href={href}
                                aria-current={isActive ? "page" : undefined}
                                className={`${linkStyles} ${isActive ? activeLinkStyles : inactiveLinkStyles}`}
                            >
                                {label}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </MobileMenu>
    );
}
