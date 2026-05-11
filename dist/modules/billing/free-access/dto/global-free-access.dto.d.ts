export declare class CreateGlobalFreeAccessWindowDto {
    startsAt: string;
    endsAt: string;
    isActive?: boolean;
    appliesToSubscriptions?: boolean;
    appliesToFeatures?: boolean;
    note?: string;
}
export declare class UpdateGlobalFreeAccessWindowDto {
    startsAt?: string;
    endsAt?: string;
    isActive?: boolean;
    appliesToSubscriptions?: boolean;
    appliesToFeatures?: boolean;
    note?: string;
}
