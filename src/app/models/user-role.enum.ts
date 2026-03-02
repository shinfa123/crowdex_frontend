export enum UserRole {
    Admin = 1,
    EventOrganizer = 2,
    SecurityPersonnel = 3
}

export const UserRoleLabel: Record<UserRole, string> = {
    [UserRole.Admin]: 'Admin',
    [UserRole.EventOrganizer]: 'Event Organizer',
    [UserRole.SecurityPersonnel]: 'Security Personnel'
};
