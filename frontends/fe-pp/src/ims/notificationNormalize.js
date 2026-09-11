/** Normalize API / Socket payloads (camelCase or snake_case) for the cloche et la liste. */
export function normalizeNotification(n) {
  if (!n || typeof n !== "object") return n;
  return {
    ...n,
    id: n.id,
    department_id: n.department_id ?? n.departmentId,
    department_name: n.department_name ?? n.departmentName,
    entity_type: n.entity_type ?? n.entityType,
    entity_id: n.entity_id ?? n.entityId,
    public_id: n.public_id ?? n.publicId,
    link_path: n.link_path ?? n.linkPath,
    object_label: n.object_label ?? n.objectLabel,
    message: n.message,
    is_read: !!(n.is_read ?? n.isRead),
    is_resolved: !!(n.is_resolved ?? n.isResolved),
    created_at: n.created_at ?? n.createdAt,
    actor_user_id: n.actor_user_id ?? n.actorUserId,
    actor_full_name: n.actor_full_name ?? n.actorFullName,
    actor_username: n.actor_username ?? n.actorUsername,
  };
}
