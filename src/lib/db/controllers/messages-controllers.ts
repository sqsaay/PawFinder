import {
    validateAccountId,
    getApiResponse,
    getErrorResponse,
    readJsonBody,
    getValidationErrorResponse,
    parseId,
} from "@/lib/utils/helpers";
import { getCurrentAccount } from "@/lib/auth/access";
import { getConversationById } from "@/lib/db/models/conversations-models";
import { validateNewData } from "@/lib/utils/validate";
import { connection } from "next/server";
import { revalidatePath } from "next/cache";
import {
    getAllMessages as listMessages,
    createMessage as insertMessage,
} from "@/lib/db/models/messages-models";

// Get all messages for a conversation belonging to the current authenticated account.
export async function getMessages(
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
        if (!(await getConversationById(id, accountId)))
            return getErrorResponse(
                "CONVERSATION_NOT_FOUND",
                "Conversation not found.",
                404,
            );
        const messages = await listMessages(id, accountId);
        return getApiResponse(
            200,
            "Messages retrieved successfully.",
            messages,
        );
    });
}

// Create a message in a conversation belonging to the current authenticated account.
export async function createMessage(
    request: Request,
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
        const body = await readJsonBody(request);
        if ("response" in body) return body.response;
        const parsed = validateNewData("message", body.data);
        if (!parsed.success)
            return getValidationErrorResponse("INVALID_MESSAGE", parsed.error);
        const message = await insertMessage(id, accountId, parsed.data);
        if (!message)
            return getErrorResponse(
                "CONVERSATION_NOT_FOUND",
                "Conversation not found.",
                404,
            );
        revalidatePath(`/inbox/${id}`);
        revalidatePath("/inbox");
        return getApiResponse(201, "Message sent successfully.", message);
    });
}
