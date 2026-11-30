import {
    protectedEndpointUnavailable,
    runAccountOperation,
    getApiResponse,
    getErrorResponse,
    readJsonBody,
    getValidationErrorResponse,
    parseId,
} from "@/lib/utils/helpers";
import { getConversationById } from "@/lib/db/models/conversations-models";
import { validateNewData } from "@/lib/utils/validate";
import {
    getAllMessages as listMessages,
    createMessage as insertMessage,
} from "@/lib/db/models/messages-models";

export const getMessages = protectedEndpointUnavailable;
export const createMessage = protectedEndpointUnavailable;

export async function getMessagesForAccount(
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

export async function createMessageForAccount(
    request: Request,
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
        return getApiResponse(201, "Message sent successfully.", message);
    });
}
