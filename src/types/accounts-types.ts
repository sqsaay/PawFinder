/*Additional Types*/

export type AccountType = "user" | "admin";



export interface Account {
    id: number;
    type: AccountType;
    email: string;
    preferredCity?: string;
    createdAt: Date;
}