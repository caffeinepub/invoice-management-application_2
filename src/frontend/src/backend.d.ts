import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface LineItem {
    id: bigint;
    total: bigint;
    rate: bigint;
    description: string;
    quantity: bigint;
}
export interface Invoice {
    id: bigint;
    total: bigint;
    clientName: string;
    date: Time;
    invoiceNumber: string;
    items: Array<LineItem>;
    taxAmount: bigint;
    taxPercentage: bigint;
    subtotal: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createInvoice(invoiceInput: {
        clientName: string;
        date: Time;
        invoiceNumber: string;
        items: Array<{
            rate: bigint;
            description: string;
            quantity: bigint;
        }>;
        taxPercentage: bigint;
    }): Promise<bigint>;
    deleteInvoice(id: bigint): Promise<void>;
    getAllInvoices(): Promise<Array<Invoice>>;
    getCallerUserRole(): Promise<UserRole>;
    getInvoice(id: bigint): Promise<Invoice>;
    initializeAccessControl(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    searchInvoices(searchTerm: string): Promise<Array<Invoice>>;
    updateInvoice(id: bigint, invoiceInput: {
        clientName: string;
        date: Time;
        invoiceNumber: string;
        items: Array<{
            rate: bigint;
            description: string;
            quantity: bigint;
        }>;
        taxPercentage: bigint;
    }): Promise<void>;
}
