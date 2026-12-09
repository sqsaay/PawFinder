"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import type {
    AdminAccountActionsProps,
    AdminAccountActionState,
} from "@/lib/db/interfaces/accounts";
import {
    deleteAccountAction,
    updateAccountAction,
} from "@/lib/actions/accounts-actions";
import Modal from "@/components/ui/Modal";

export default function AdminAccountActions({
    account,
}: AdminAccountActionsProps) {
    const router = useRouter();
    const viewDialog = useRef<HTMLDialogElement>(null);
    const editDialog = useRef<HTMLDialogElement>(null);
    const deleteDialog = useRef<HTMLDialogElement>(null);

    const initialEditState: AdminAccountActionState = {
        success: false,
        message: "",
    };
    async function editAccount(
        previousState: AdminAccountActionState,
        formData: FormData,
    ): Promise<AdminAccountActionState> {
        const password = String(formData.get("password") ?? "").trim();
        let role: "USER" | "ADMIN" = "USER";
        if (String(formData.get("role") ?? "USER") === "ADMIN") {
            role = "ADMIN";
        }
        const updated = await updateAccountAction(account.id, {
            email: String(formData.get("email") ?? "").trim(),
            username: String(formData.get("username") ?? "").trim(),
            displayName: String(formData.get("displayName") ?? "").trim(),
            preferredCity:
                String(formData.get("preferredCity") ?? "").trim() || null,
            role,
            password: password || undefined,
        });
        if (!updated) {
            return {
                success: false,
                message:
                    "Could not update this account. Check the fields and try again.",
            };
        }
        return {
            success: true,
            message: "Account updated.",
        };
    }
    const [editState, editAction, editing] = useActionState(
        editAccount,
        initialEditState,
    );

    const initialDeleteState: AdminAccountActionState = {
        success: false,
        message: "",
    };
    async function deleteAccount(
        previousState: AdminAccountActionState,
    ): Promise<AdminAccountActionState> {
        const deleted = await deleteAccountAction(account.id);
        if (!deleted) {
            return {
                success: false,
                message: "Could not delete this account.",
            };
        }
        return {
            success: true,
            message: "Account deleted.",
        };
    }
    const [deleteState, deleteAction, deleting] = useActionState(
        deleteAccount,
        initialDeleteState,
    );

    useEffect(() => {
        if (editState.success) {
            editDialog.current?.close();
            router.refresh();
        }
    }, [editState.success, router]);

    useEffect(() => {
        if (deleteState.success) {
            deleteDialog.current?.close();
            router.refresh();
        }
    }, [deleteState.success, router]);

    let editLabel = "Save changes";
    if (editing) editLabel = "Saving...";
    let deleteLabel = "Delete";
    if (deleting) deleteLabel = "Deleting...";

    return (
        <div className="flex flex-wrap gap-2">
            <button
                type="button"
                onClick={() => viewDialog.current?.showModal()}
                className="paw-button-secondary px-3"
            >
                View
            </button>
            <button
                type="button"
                onClick={() => editDialog.current?.showModal()}
                className="paw-button-secondary px-3"
            >
                Edit
            </button>
            <button
                type="button"
                onClick={() => deleteDialog.current?.showModal()}
                className="paw-button-secondary border-alert px-3 text-alert"
            >
                Delete
            </button>

            <Modal
                ref={viewDialog}
                className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-slate-950/45"
            >
                <h2 className="text-xl font-bold">Account details</h2>
                <dl className="mt-5 grid gap-3 text-sm">
                    <div>
                        <dt className="text-muted">Display name</dt>
                        <dd className="font-semibold">{account.displayName}</dd>
                    </div>
                    <div>
                        <dt className="text-muted">Username</dt>
                        <dd>@{account.username}</dd>
                    </div>
                    <div>
                        <dt className="text-muted">Email</dt>
                        <dd>{account.email}</dd>
                    </div>
                    <div>
                        <dt className="text-muted">Role</dt>
                        <dd>{account.role}</dd>
                    </div>
                    <div>
                        <dt className="text-muted">Preferred city</dt>
                        <dd>{account.preferredCity ?? "Not set"}</dd>
                    </div>
                    <div>
                        <dt className="text-muted">Joined</dt>
                        <dd>{new Date(account.createdAt).toLocaleString()}</dd>
                    </div>
                </dl>
                <button
                    type="button"
                    onClick={() => viewDialog.current?.close()}
                    className="paw-button-primary mt-6"
                >
                    Close
                </button>
            </Modal>

            <Modal
                ref={editDialog}
                className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-slate-950/45"
            >
                <h2 className="text-xl font-bold">Edit account</h2>
                <form action={editAction} className="mt-5 space-y-4">
                    <label className="block">
                        <span className="mb-1 block text-sm font-semibold">
                            Display name
                        </span>
                        <input
                            name="displayName"
                            required
                            defaultValue={account.displayName}
                            className="paw-field"
                        />
                    </label>
                    <label className="block">
                        <span className="mb-1 block text-sm font-semibold">
                            Username
                        </span>
                        <input
                            name="username"
                            required
                            pattern="[A-Za-z0-9_]+"
                            defaultValue={account.username}
                            className="paw-field"
                        />
                    </label>
                    <label className="block">
                        <span className="mb-1 block text-sm font-semibold">
                            Email
                        </span>
                        <input
                            name="email"
                            type="email"
                            required
                            defaultValue={account.email}
                            className="paw-field"
                        />
                    </label>
                    <label className="block">
                        <span className="mb-1 block text-sm font-semibold">
                            Preferred city
                        </span>
                        <input
                            name="preferredCity"
                            defaultValue={account.preferredCity ?? ""}
                            className="paw-field"
                        />
                    </label>
                    <label className="block">
                        <span className="mb-1 block text-sm font-semibold">
                            Role
                        </span>
                        <select
                            name="role"
                            defaultValue={account.role}
                            className="paw-field"
                        >
                            <option value="USER">User</option>
                            <option value="ADMIN">Admin</option>
                        </select>
                    </label>
                    <label className="block">
                        <span className="mb-1 block text-sm font-semibold">
                            New password
                        </span>
                        <input
                            name="password"
                            type="password"
                            minLength={8}
                            maxLength={128}
                            placeholder="Leave blank to keep current password"
                            className="paw-field"
                        />
                    </label>
                    {editState.message && (
                        <p role="alert" className={editState.success
                            ? "text-sm text-brand"
                            : "text-sm text-alert"}>
                            {editState.message}
                        </p>
                    )}
                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => editDialog.current?.close()}
                            className="paw-button-secondary"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={editing}
                            className="paw-button-primary disabled:opacity-60"
                        >
                            {editLabel}
                        </button>
                    </div>
                </form>
            </Modal>

            <Modal
                ref={deleteDialog}
                className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-slate-950/45"
            >
                <h2 className="text-xl font-bold">Delete account?</h2>
                <p className="mt-2 text-sm text-muted">
                    Delete @{account.username}? This action cannot be undone.
                </p>
                <form action={deleteAction} className="mt-6 flex justify-end gap-3">
                    {deleteState.message && (
                        <p role="alert" className="mr-auto text-sm text-alert">
                            {deleteState.message}
                        </p>
                    )}
                    <button
                        type="button"
                        onClick={() => deleteDialog.current?.close()}
                        className="paw-button-secondary"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={deleting}
                        className="paw-button-secondary border-alert text-alert disabled:opacity-60"
                    >
                        {deleteLabel}
                    </button>
                </form>
            </Modal>
        </div>
    );
}
