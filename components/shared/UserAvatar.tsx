interface UserAvatarProps {
    src?: string | null;
    username?: string;
    size?: "sm" | "md" | "lg";
}

export function UserAvatar({ src, username, size = "md" }: UserAvatarProps) {
    const sizeClasses = {
        sm: "h-8 w-8",
        md: "h-10 w-10",
        lg: "h-16 w-16",
    };

    const initial = username?.charAt(0).toUpperCase() || "?";

    if (src) {
        return (
            <img
                src={src}
                alt={username || "User avatar"}
                className={`${sizeClasses[size]} rounded-full object-cover`}
            />
        );
    }

    return (
        <div
            className={`${sizeClasses[size]} flex items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-purple-400 text-white font-semibold`}
        >
            {initial}
        </div>
    );
}
