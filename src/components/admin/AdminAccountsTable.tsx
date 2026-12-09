import type { AdminAccountsTableProps } from "@/lib/db/interfaces/accounts";
import AdminAccountActions from "./AdminAccountActions";

export default function AdminAccountsTable({
    accounts,
}: AdminAccountsTableProps) {
    if (accounts.length === 0) {
        return (
            <div className="buddy-card p-6 text-center text-muted">
                No users match these filters.
            </div>
        );
    }

    return (
        <>
            <div className="hidden overflow-hidden rounded-[2rem] border border-border bg-surface shadow-sm md:block">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-border bg-brand-soft/60 text-xs uppercase tracking-wide text-muted">
                            <tr>
                                <th className="px-5 py-3">User</th>
                                <th className="px-5 py-3">Email</th>
                                <th className="px-5 py-3">Role</th>
                                <th className="px-5 py-3">Preferred city</th>
                                <th className="px-5 py-3">Joined</th>
                                <th className="px-5 py-3 text-right">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {accounts.map((account) => (
                                <tr
                                    key={account.id}
                                    className="hover:bg-background"
                                >
                                    <td className="px-5 py-4">
                                        <div className="font-semibold">
                                            {account.displayName}
                                        </div>
                                        <div className="text-xs text-muted">
                                            @{account.username}
                                        </div>
                                    </td>
                                    <td className="px-5 py-4">
                                        {account.email}
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand">
                                            {account.role}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4">
                                        {account.preferredCity ?? "Not set"}
                                    </td>
                                    <td className="px-5 py-4">
                                        {new Date(
                                            account.createdAt,
                                        ).toLocaleDateString()}
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="flex justify-end">
                                            <AdminAccountActions
                                                account={account}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            <div className="grid gap-3 md:hidden">
                {accounts.map((account) => (
                    <article key={account.id} className="buddy-card p-5">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <h2 className="font-bold">
                                    {account.displayName}
                                </h2>
                                <p className="text-sm text-muted">
                                    @{account.username}
                                </p>
                            </div>
                            <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand">
                                {account.role}
                            </span>
                        </div>
                        <dl className="mt-4 grid gap-2 text-sm">
                            <div className="flex justify-between gap-3">
                                <dt className="text-muted">Email</dt>
                                <dd className="text-right">{account.email}</dd>
                            </div>
                            <div className="flex justify-between gap-3">
                                <dt className="text-muted">Preferred city</dt>
                                <dd>{account.preferredCity ?? "Not set"}</dd>
                            </div>
                            <div className="flex justify-between gap-3">
                                <dt className="text-muted">Joined</dt>
                                <dd>
                                    {new Date(
                                        account.createdAt,
                                    ).toLocaleDateString()}
                                </dd>
                            </div>
                        </dl>
                        <div className="mt-4">
                            <AdminAccountActions account={account} />
                        </div>
                    </article>
                ))}
            </div>
        </>
    );
}
