import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Contribution {
    principal: Principal;
    amount: bigint;
}
export interface CampaignView {
    id: bigint;
    title: string;
    creator: Principal;
    goalAmount: bigint;
    contributions: Array<Contribution>;
    description: string;
    deadline: bigint;
    totalRaised: bigint;
    withdrawn: boolean;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    contributeToCampaign(campaignId: bigint, amount: bigint): Promise<void>;
    createCampaign(title: string, description: string, goalAmount: bigint, deadline: bigint): Promise<bigint>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCampaign(id: bigint): Promise<CampaignView>;
    getCampaigns(): Promise<Array<CampaignView>>;
    getContribution(campaignId: bigint, contributor: Principal): Promise<bigint>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    refundContribution(campaignId: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    withdrawFunds(campaignId: bigint): Promise<void>;
}
