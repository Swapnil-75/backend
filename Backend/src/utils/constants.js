export const UserRolesEnum = {
  ADMIN: 'admin',
  USER: 'user',
  GUEST: 'guest',
};      
export const AvailableUserRoles = Object.values(UserRolesEnum);

export const TaskStatusEnum = {
  TODO: 'todo',
    IN_PROGRESS: 'in_progress',
    DONE: 'done',
};
export const AvailableTaskStatuses = Object.values(TaskStatusEnum);