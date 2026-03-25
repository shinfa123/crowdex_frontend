export interface Alert {
    id?: number;
    event?: any;
    user?: any;
    riskStatus?: string; // LOW, MEDIUM, HIGH
    message?: string;
    isOpen?: boolean;
    isActive?: boolean;
}
