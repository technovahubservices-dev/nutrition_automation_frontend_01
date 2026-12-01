export const reminderStatusLabels = Object.freeze({
  pending: "Pending",
  sent: "Sent",
  delivered: "Delivered",
  read: "Read",
  failed: "Failed"
});

export function getReminderStatusLabel(status) {
  return Object.hasOwn(reminderStatusLabels, status)
    ? reminderStatusLabels[status]
    : "Unknown";
}

export function isSuccessfulReminder(status) {
  return ["sent", "delivered", "read"].includes(status);
}
