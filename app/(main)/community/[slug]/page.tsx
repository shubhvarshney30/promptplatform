"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/lib/hooks/useAuth";

interface User {
    id: string;
    username: string;
    profile_picture_url: string | null;
}

interface Message {
    id: string;
    content: string;
    image_url?: string;
    is_pinned: boolean;
    is_edited: boolean;
    likes_count: number;
    replies_count: number;
    created_at: string;
    parent_message_id?: string;
    is_liked: boolean;
    is_own: boolean;
    user: User;
}

interface Channel {
    id: string;
    name: string;
    slug: string;
    description: string;
    icon: string;
    online_count: number;
    message_count: number;
    pinned_messages: Message[];
}

// Icons
const HeartIcon = ({ filled }: { filled?: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
    </svg>
);

const ReplyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
    </svg>
);

const SendIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
    </svg>
);

// Format relative time
const formatTime = (dateStr: string): string => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);

    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
};

// Message Component
function MessageItem({
    message,
    onLike,
    onReply,
}: {
    message: Message;
    onLike: (id: string) => void;
    onReply: (id: string) => void;
}) {
    return (
        <div className="group flex gap-3 rounded-lg p-3 transition-colors hover:bg-white/[0.02]">
            {/* Avatar */}
            <Link href={`/profile/${message.user.username}`} className="flex-shrink-0">
                {message.user.profile_picture_url ? (
                    <img
                        src={message.user.profile_picture_url}
                        alt={message.user.username}
                        className="h-9 w-9 rounded-full object-cover"
                    />
                ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#A7F175]/20 to-[#A7F175]/5 text-sm font-medium text-[#A7F175]">
                        {message.user.username[0]?.toUpperCase()}
                    </div>
                )}
            </Link>

            {/* Content */}
            <div className="flex-1 min-w-0">
                {/* Header */}
                <div className="flex items-center gap-2 mb-1">
                    <Link
                        href={`/profile/${message.user.username}`}
                        className="text-sm font-medium text-white hover:text-[#A7F175] transition-colors"
                    >
                        @{message.user.username}
                    </Link>
                    <span className="text-xs text-gray-600">{formatTime(message.created_at)}</span>
                    {message.is_edited && (
                        <span className="text-xs text-gray-700">(edited)</span>
                    )}
                    {message.is_pinned && (
                        <span className="text-xs text-yellow-500">📌 Pinned</span>
                    )}
                </div>

                {/* Message Content */}
                <p className="text-sm text-gray-300 whitespace-pre-wrap break-words">
                    {message.content}
                </p>

                {/* Image Attachment */}
                {message.image_url && (
                    <div className="mt-2 max-w-xs">
                        <img
                            src={message.image_url}
                            alt="Attachment"
                            className="rounded-lg max-h-60 object-cover"
                        />
                    </div>
                )}

                {/* Actions */}
                <div className="mt-2 flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={() => onLike(message.id)}
                        className={`flex items-center gap-1 text-xs transition-colors ${message.is_liked
                            ? "text-red-400"
                            : "text-gray-600 hover:text-red-400"
                            }`}
                    >
                        <HeartIcon filled={message.is_liked} />
                        {message.likes_count > 0 && message.likes_count}
                    </button>
                    <button
                        onClick={() => onReply(message.id)}
                        className="flex items-center gap-1 text-xs text-gray-600 hover:text-[#A7F175] transition-colors"
                    >
                        <ReplyIcon />
                        {message.replies_count > 0 && message.replies_count}
                    </button>
                </div>
            </div>
        </div>
    );
}

// Loading skeleton
function MessageSkeleton() {
    return (
        <div className="flex gap-3 p-3 animate-pulse">
            <div className="h-9 w-9 rounded-full bg-white/10 flex-shrink-0" />
            <div className="flex-1 space-y-2">
                <div className="flex gap-2">
                    <div className="h-3 w-20 rounded bg-white/10" />
                    <div className="h-3 w-12 rounded bg-white/5" />
                </div>
                <div className="h-4 w-3/4 rounded bg-white/5" />
            </div>
        </div>
    );
}

export default function ChannelPage() {
    const params = useParams();
    const slug = params.slug as string;
    const { user, isAuthenticated, isLoading: authLoading } = useAuth();

    const [channel, setChannel] = useState<Channel | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [newMessage, setNewMessage] = useState("");
    const [sending, setSending] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [nextCursor, setNextCursor] = useState<string | null>(null);

    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    // Fetch channel details
    const fetchChannel = useCallback(async () => {
        try {
            const res = await fetch(`/api/community/channels/${slug}`);
            const data = await res.json();

            if (data.success) {
                setChannel(data.data);
            } else {
                setError(data.error?.message || "Channel not found");
            }
        } catch (err) {
            console.error("Fetch channel error:", err);
            setError("Failed to load channel");
        }
    }, [slug]);

    // Fetch messages
    const fetchMessages = useCallback(async (cursor?: string) => {
        try {
            if (cursor) {
                setLoadingMore(true);
            } else {
                setLoading(true);
            }

            const url = cursor
                ? `/api/community/channels/${slug}/messages?cursor=${cursor}`
                : `/api/community/channels/${slug}/messages`;

            const res = await fetch(url);
            const data = await res.json();

            if (data.success) {
                if (cursor) {
                    setMessages(prev => [...prev, ...data.data]);
                } else {
                    // Reverse to show oldest at top
                    setMessages(data.data.reverse());
                }
                setNextCursor(data.pagination.nextCursor);
                setHasMore(data.pagination.hasMore);
            }
        } catch (err) {
            console.error("Fetch messages error:", err);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [slug]);

    useEffect(() => {
        fetchChannel();
        fetchMessages();
    }, [fetchChannel, fetchMessages]);

    // Scroll to bottom on new messages
    useEffect(() => {
        if (messagesContainerRef.current && !loading) {
            messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
    }, [messages, loading]);

    // Send message
    const handleSend = async () => {
        if (!newMessage.trim() || sending || !isAuthenticated) return;

        setSending(true);
        try {
            const res = await fetch(`/api/community/channels/${slug}/messages`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content: newMessage.trim() }),
            });

            const data = await res.json();

            if (data.success) {
                setMessages(prev => [...prev, data.data]);
                setNewMessage("");
                // Scroll to bottom
                setTimeout(() => {
                    if (messagesContainerRef.current) {
                        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
                    }
                }, 50);
            } else {
                alert(data.error?.message || "Failed to send message");
            }
        } catch (err) {
            console.error("Send message error:", err);
            alert("Failed to send message");
        } finally {
            setSending(false);
        }
    };

    // Handle like
    const handleLike = async (messageId: string) => {
        if (!isAuthenticated) {
            alert("Please sign in to like messages");
            return;
        }

        const message = messages.find(m => m.id === messageId);
        if (!message) return;

        const isLiked = message.is_liked;
        const method = isLiked ? "DELETE" : "POST";

        // Optimistic update
        setMessages(prev =>
            prev.map(m =>
                m.id === messageId
                    ? {
                        ...m,
                        is_liked: !isLiked,
                        likes_count: isLiked ? m.likes_count - 1 : m.likes_count + 1,
                    }
                    : m
            )
        );

        try {
            await fetch(`/api/community/messages/${messageId}/like`, { method });
        } catch (err) {
            // Revert on error
            setMessages(prev =>
                prev.map(m =>
                    m.id === messageId
                        ? {
                            ...m,
                            is_liked: isLiked,
                            likes_count: message.likes_count,
                        }
                        : m
                )
            );
        }
    };

    // Handle reply
    const handleReply = (messageId: string) => {
        const message = messages.find(m => m.id === messageId);
        if (message && inputRef.current) {
            setNewMessage(`@${message.user.username} `);
            inputRef.current.focus();
        }
    };

    // Handle Enter key
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-16">
                <p className="text-red-400 mb-4">{error}</p>
                <Link href="/community" className="text-[#A7F175] hover:underline">
                    ← Back to Community
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-4xl h-[calc(100vh-8rem)] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                <div className="flex items-center gap-3">
                    <Link
                        href="/community"
                        className="text-gray-500 hover:text-white transition-colors"
                    >
                        ←
                    </Link>
                    {channel ? (
                        <>
                            <span className="text-2xl">{channel.icon}</span>
                            <div>
                                <h1 className="text-lg font-semibold text-white">
                                    {channel.name}
                                </h1>
                                <p className="text-xs text-gray-500">
                                    {channel.online_count} online • {channel.message_count} messages
                                </p>
                            </div>
                        </>
                    ) : (
                        <div className="animate-pulse h-8 w-32 rounded bg-white/10" />
                    )}
                </div>
            </div>

            {/* Messages Container */}
            <div
                ref={messagesContainerRef}
                className="flex-1 overflow-y-auto space-y-1 scrollbar-thin scrollbar-thumb-white/10"
            >
                {/* Load More */}
                {hasMore && !loading && (
                    <div className="text-center py-4">
                        <button
                            onClick={() => fetchMessages(nextCursor || undefined)}
                            disabled={loadingMore}
                            className="text-sm text-gray-500 hover:text-white transition-colors"
                        >
                            {loadingMore ? "Loading..." : "Load older messages"}
                        </button>
                    </div>
                )}

                {/* Loading */}
                {loading && (
                    <>
                        {[...Array(8)].map((_, i) => (
                            <MessageSkeleton key={i} />
                        ))}
                    </>
                )}

                {/* Messages */}
                {!loading && messages.map(message => (
                    <MessageItem
                        key={message.id}
                        message={message}
                        onLike={handleLike}
                        onReply={handleReply}
                    />
                ))}

                {/* Empty State */}
                {!loading && messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-16 text-gray-500">
                        <span className="text-4xl mb-4">💬</span>
                        <p>No messages yet. Be the first to say something!</p>
                    </div>
                )}
            </div>

            {/* Message Input */}
            <div className="border-t border-white/10 pt-4 mt-4">
                {isAuthenticated ? (
                    <div className="flex gap-3">
                        <textarea
                            ref={inputRef}
                            value={newMessage}
                            onChange={e => setNewMessage(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Type your message..."
                            rows={1}
                            className="flex-1 resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-gray-600 focus:border-[#A7F175]/50 focus:outline-none focus:ring-1 focus:ring-[#A7F175]/25"
                            disabled={sending}
                        />
                        <button
                            onClick={handleSend}
                            disabled={!newMessage.trim() || sending}
                            className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#A7F175] text-black transition-all hover:bg-[#95d966] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {sending ? (
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-black/20 border-t-black" />
                            ) : (
                                <SendIcon />
                            )}
                        </button>
                    </div>
                ) : (
                    <div className="text-center py-4">
                        <p className="text-gray-500 mb-2">Sign in to join the conversation</p>
                        <Link
                            href="/login"
                            className="inline-block rounded-lg bg-[#A7F175] px-4 py-2 text-sm font-medium text-black hover:bg-[#95d966] transition-colors"
                        >
                            Sign In
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
