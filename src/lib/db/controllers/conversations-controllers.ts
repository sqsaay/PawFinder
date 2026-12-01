import {
    runAccountOperation,
    getApiResponse,
    getErrorResponse,
    readJsonBody,
    getValidationErrorResponse,
    parseId,
    getSessionAccount,
} from "@/lib/utils/helpers";
import { isDuplicateError, validateNewData } from "@/lib/utils/validate";
import {
    getAllConversations as listConversations,
    getConversationById as findConversation,
    createConversation as insertConversation,
} from "@/lib/db/models/conversations-models";

export async function getConversations() {
    const account = await getSessionAccount();
    if (!account) {
        return getErrorResponse(
            "UNAUTHORIZED",
            "Authentication is required.",
            401,
        );
    }
    return getConversationsForAccount(account.id);
}

export async function getConversation(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const account = await getSessionAccount();
    if (!account) {
        return getErrorResponse(
            "UNAUTHORIZED",
            "Authentication is required.",
            401,
        );
    }
    return getConversationForAccount((await params).id, account.id);
}

export async function createConversation(request: Request) {
    const account = await getSessionAccount();
    if (!account) {
        return getErrorResponse(
            "UNAUTHORIZED",
            "Authentication is required.",
            401,
        );
    }
    return createConversationForAccount(request, account.id);
}

export async function getConversationsForAccount(accountId: number) {
    return runAccountOperation(accountId, async () => {
        const conversations = await listConversations(accountId);
        return getApiResponse(
            200,
            "Conversations retrieved successfully.",
            conversations,
        );
    });
}

export async function getConversationForAccount(
    idParam: string,
    accountId: number,
) {
    return runAccountOperation(accountId, async () => {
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

export async function createConversationForAccount(
    request: Request,
    accountId: number,
) {
    return runAccountOperation(accountId, async () => {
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
            return getApiResponse(
                201,
                "Conversation created successfully.",
                conversation,
            );
        } catch (error) {
            if (
                isDuplicateError(
                    error,
                    "conversations_report_id_initiator_id_key",
                )
            ) {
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
