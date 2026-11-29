// Roles: developer ("Web geliştirici") = full control incl. deleting; admin = everything except deleting/removing.
export const isAdmin = (role) => role === 'admin' || role === 'developer';
export const canDelete = (role) => role === 'developer';
export const STAFF_DOMAIN = 'staff.drburakkavlakoglu.com';
export const loginEmail = (username) => `${String(username || '').trim().toLowerCase()}@${STAFF_DOMAIN}`;
