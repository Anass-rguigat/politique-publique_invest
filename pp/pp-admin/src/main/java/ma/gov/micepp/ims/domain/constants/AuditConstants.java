package ma.gov.micepp.ims.domain.constants;

import java.util.List;

public final class AuditConstants {

    public static final List<String> KNOWN_AUDIT_ACTIONS = List.of(
            "create",
            "update",
            "delete",
            "archive",
            "restore",
            "accepted",
            "rejected",
            "pending",
            "submitted",
            "published",
            "unpublished",
            "login",
            "login_failed",
            "logout",
            "password_change",
            "token_rotation",
            "refresh_token_replay",
            "notification_read",
            "notifications_read_all",
            "notification_created",
            "notification_resolved");

    public static final List<String> KNOWN_ENTITY_TYPES = List.of(
            "user",
            "auth",
            "department",
            "notification",
            "politique_publique",
            "phase1:interdependances",
            "phase1:parties-prenantes",
            "phase1:risques",
            "phase1:validation-cadrage",
            "phase1:problematiques",
            "phase2:evaluation-note",
            "phase2:formalisation-ex-ante",
            "phase3:checklist-adoption",
            "obs_seed_pne",
            "obs_cartography",
            "obs_interdependence",
            "obs_stakeholder",
            "obs_risk",
            "obs_domain",
            "obs_ministry",
            "obs_policy",
            "obs_policy_document_file",
            "obs_reference_year",
            "obs_portal_news",
            "obs_portal_page_content",
            "obs_portal_page_content_asset");

    private AuditConstants() {
    }
}
