import {
    validateAccountId,
    getApiResponse,
    getErrorResponse,
    readJsonBody,
    getValidationErrorResponse,
    parseId,
} from "@/lib/utils/helpers";
import { getCurrentAccount } from "@/lib/auth/access";
import { isDuplicateError, validateNewData } from "@/lib/utils/validate";
import { connection } from "next/server";
import { revalidatePath } from "next/cache";
import {
    getAllConversations as listConversations,
    getConversationById as findConversation,
    createConversation as insertConversation,
} from "@/lib/db/models/conversations-models";

// Get all conversations for the current authenticated account.
export async function getConversations() {
    await connection();
    let account;
    try {
        account = await getCurrentAccount();
    } catch (error) {
        console.error("Account lookup failed:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "The account could not be retrieved.",
            500,
        );
    }
    if (!account) {
        return getErrorResponse(
            "UNAUTHORIZED",
            "Authentication is required.",
            401,
        );
    }
    const accountId = account.id;
    return validateAccountId(accountId, async () => {
        const conversations = await listConversations(accountId);
        return getApiResponse(
            200,
            "Conversations retrieved successfully.",
            conversations,
        );
    });
}

// Get a conversation by ID for the current authenticated account.
export async function getConversation(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    await connection();
    let account;
    try {
        account = await getCurrentAccount();
    } catch (error) {
        console.error("Account lookup failed:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "The account could not be retrieved.",
            500,
        );
    }
    if (!account) {
        return getErrorResponse(
            "UNAUTHORIZED",
            "Authentication is required.",
            401,
        );
    }
    const idParam = (await params).id;
    const accountId = account.id;
    return validateAccountId(accountId, async () => {
        const id = parseId(idParam);
        if (id === null)
            return getErrorResponse(
                "INVALID_CONVERSATION_ID",
                "The conversation ID is invalid.",
                400,
            );
        const conversation = await findConversation(id, accountId);
        if (!conversation)
            return getErrorResponse(
                "CONVERSATION_NOT_FOUND",
                "Conversation not found.",
                404,
            );
        return getApiResponse(
            200,
            "Conversation retrieved successfully.",
            conversation,
        );
    });
}

// Create a conversation for the current authenticated account.
export async function createConversation(request: Request) {
    await connection();
    let account;
    try {
        account = await getCurrentAccount();
    } catch (error) {
        console.error("Account lookup failed:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "The account could not be retrieved.",
            500,
        );
    }
    if (!account) {
        return getErrorResponse(
            "UNAUTHORIZED",
            "Authentication is required.",
            401,
        );
    }
    const accountId = account.id;
    return validateAccountId(accountId, async () => {
        const body = await readJsonBody(request);
        if ("response" in body) return body.response;
        const parsed = validateNewData("conversation", body.data);
        if (!parsed.success)
            return getValidationErrorResponse(
                "INVALID_CONVERSATION",
                parsed.error,
            );
        try {
            const conversation = await insertConversation(
                parsed.data.reportId,
                accountId,
            );
            if (!conversation)
                return getErrorResponse(
                    "REPORT_UNAVAILABLE",
                    "The report was not found or belongs to you.",
                    404,
                );
            revalidatePath("/inbox");
            revalidatePath(`/inbox/${conversation.id}`);
            return getApiResponse(
                201,
                "Conversation created successfully.",
                conversation,
            );
        } catch (error) {
            if (isDuplicateError(error)) {
                return getErrorResponse(
                    "CONVERSATION_EXISTS",
                    "A conversation for this report already exists.",
                    409,
                );
            }
            throw error;
        }
    });
}
