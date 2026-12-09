export function getConversationThreadProblem(
    status: number,
): "signed-out" | "not-found" | "unavailable" | null {
    if (status === 401) return "signed-out";
    if (status === 403 || status === 404) return "not-found";
    if (status === 503) return "unavailable";
    return null;
}
