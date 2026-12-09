"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import type {
    AdminReportActionsProps,
    AdminReportActionState,
} from "@/lib/db/interfaces/reports";
import {
    deleteAdminReportAction,
    updateAdminReportAction,
} from "@/lib/actions/reports-actions";
import Modal from "@/components/ui/Modal";

export default function AdminReportActions({
    report,
}: AdminReportActionsProps) {
    const router = useRouter();
    const viewDialog = useRef<HTMLDialogElement>(null);
    const editDialog = useRef<HTMLDialogElement>(null);
    const deleteDialog = useRef<HTMLDialogElement>(null);

    const initialEditState: AdminReportActionState = {
        success: false,
        message: "",
    };
    async function editReport(
        previousState: AdminReportActionState,
        formData: FormData,
    ): Promise<AdminReportActionState> {
        const occurredAt = String(
            formData.get("occurredAt") ?? "",
        ).trim();
        const occurredDate = new Date(occurredAt);
        if (!Number.isFinite(occurredDate.getTime())) {
            return {
                success: false,
                message: "Enter a valid occurred date and time.",
            };
        }
        let reportType: "MISSING" | "SPOTTED" | "TEMPORARY_CARE" =
            "SPOTTED";
        const typeValue = String(formData.get("type") ?? "SPOTTED");
        if (typeValue === "MISSING") reportType = "MISSING";
        if (typeValue === "TEMPORARY_CARE") {
            reportType = "TEMPORARY_CARE";
        }
        let caseStatus: "ACTIVE" | "RESOLVED" = "ACTIVE";
        if (
            String(formData.get("caseStatus") ?? "ACTIVE") === "RESOLVED"
        ) {
            caseStatus = "RESOLVED";
        }
        const updated = await updateAdminReportAction(report.id, {
            type: reportType,
            caseStatus,
            originReportId: report.originReportId,
            species: String(formData.get("species") ?? "").trim(),
            petName:
                String(formData.get("petName") ?? "").trim() || null,
            description: String(formData.get("description") ?? "").trim(),
            identifyingCharacteristics:
                String(formData.get("identifyingCharacteristics") ?? "").trim() ||
                null,
            occurredAt: occurredDate.toISOString(),
            latitude: report.latitude,
            longitude: report.longitude,
            city: String(formData.get("city") ?? "").trim(),
        });
        if (!updated) {
            return {
                success: false,
                message:
                    "Could not update this report. Check the fields and try again.",
            };
        }
        return {
            success: true,
            message: "Report updated.",
        };
    }
    const [editState, editAction, editing] = useActionState(
        editReport,
        initialEditState,
    );

    const initialDeleteState: AdminReportActionState = {
        success: false,
        message: "",
    };
    async function deleteReport(
        previousState: AdminReportActionState,
    ): Promise<AdminReportActionState> {
        const deleted = await deleteAdminReportAction(report.id);
        if (!deleted) {
            return {
                success: false,
                message: "Could not delete this report.",
            };
        }
        return {
            success: true,
            message: "Report deleted.",
        };
    }
    const [deleteState, deleteAction, deleting] = useActionState(
        deleteReport,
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

    let occurredAtDefault = "";
    if (report.occurredAt) {
        occurredAtDefault = new Date(report.occurredAt)
            .toISOString()
            .slice(0, 16);
    }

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
                <h2 className="text-xl font-bold">
                    {report.petName || report.species}
                </h2>
                <dl className="mt-5 grid gap-3 text-sm">
                    <div>
                        <dt className="text-muted">Type</dt>
                        <dd>{report.type.replaceAll("_", " ")}</dd>
                    </div>
                    <div>
                        <dt className="text-muted">Status</dt>
                        <dd>{report.caseStatus}</dd>
                    </div>
                    <div>
                        <dt className="text-muted">Species</dt>
                        <dd>{report.species}</dd>
                    </div>
                    <div>
                        <dt className="text-muted">Description</dt>
                        <dd>{report.description}</dd>
                    </div>
                    <div>
                        <dt className="text-muted">Characteristics</dt>
                        <dd>{report.identifyingCharacteristics ?? "Not provided"}</dd>
                    </div>
                    <div>
                        <dt className="text-muted">City</dt>
                        <dd>{report.city}</dd>
                    </div>
                    <div>
                        <dt className="text-muted">Occurred</dt>
                        <dd>{new Date(report.occurredAt).toLocaleString()}</dd>
                    </div>
                    <div>
                        <dt className="text-muted">Last updated</dt>
                        <dd>{new Date(report.updatedAt).toLocaleString()}</dd>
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
                <h2 className="text-xl font-bold">Edit report</h2>
                <form action={editAction} className="mt-5 space-y-4">
                    <label className="block">
                        <span className="mb-1 block text-sm font-semibold">
                            Report type
                        </span>
                        <select
                            name="type"
                            defaultValue={report.type}
                            className="paw-field"
                        >
                            <option value="MISSING">Missing</option>
                            <option value="SPOTTED">Spotted</option>
                            <option value="TEMPORARY_CARE">Temporary care</option>
                        </select>
                    </label>
                    <label className="block">
                        <span className="mb-1 block text-sm font-semibold">
                            Case status
                        </span>
                        <select
                            name="caseStatus"
                            defaultValue={report.caseStatus}
                            className="paw-field"
                        >
                            <option value="ACTIVE">Active</option>
                            <option value="RESOLVED">Resolved</option>
                        </select>
                    </label>
                    <label className="block">
                        <span className="mb-1 block text-sm font-semibold">
                            Species
                        </span>
                        <input
                            name="species"
                            required
                            defaultValue={report.species}
                            className="paw-field"
                        />
                    </label>
                    <label className="block">
                        <span className="mb-1 block text-sm font-semibold">
                            Pet name
                        </span>
                        <input
                            name="petName"
                            defaultValue={report.petName ?? ""}
                            className="paw-field"
                        />
                    </label>
                    <label className="block">
                        <span className="mb-1 block text-sm font-semibold">
                            Description
                        </span>
                        <textarea
                            name="description"
                            required
                            defaultValue={report.description}
                            className="paw-field min-h-24"
                        />
                    </label>
                    <label className="block">
                        <span className="mb-1 block text-sm font-semibold">
                            Identifying characteristics
                        </span>
                        <input
                            name="identifyingCharacteristics"
                            defaultValue={
                                report.identifyingCharacteristics ?? ""
                            }
                            className="paw-field"
                        />
                    </label>
                    <label className="block">
                        <span className="mb-1 block text-sm font-semibold">
                            Occurred date and time
                        </span>
                        <input
                            name="occurredAt"
                            type="datetime-local"
                            required
                            defaultValue={occurredAtDefault}
                            className="paw-field"
                        />
                    </label>
                    <label className="block">
                        <span className="mb-1 block text-sm font-semibold">
                            City
                        </span>
                        <input
                            name="city"
                            required
                            defaultValue={report.city}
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
                <h2 className="text-xl font-bold">Delete report?</h2>
                <p className="mt-2 text-sm text-muted">
                    Delete this {report.type.replaceAll("_", " ").toLowerCase()} report? This action cannot be undone.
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
