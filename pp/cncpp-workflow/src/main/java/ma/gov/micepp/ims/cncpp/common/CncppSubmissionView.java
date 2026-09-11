package ma.gov.micepp.ims.cncpp.common;

import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.domain.entity.PolitiquePublique;
import ma.gov.micepp.ims.domain.entity.User;

import java.time.Instant;
import java.util.Map;

public interface CncppSubmissionView {

    Integer getId();

    Integer getPolitiquePubliqueId();

    PolitiquePublique getRefPolitiquePublique();

    Integer getUserId();

    User getUser();

    Integer getDepartmentId();

    Department getDepartment();

    String getStatus();

    String getRejectionReason();

    Instant getPublishedAt();

    Integer getPublishedByUserId();

    Instant getDeletedAt();

    Map<String, Object> getPayload();

    void setPayload(Map<String, Object> payload);

    void setStatus(String status);

    void setRejectionReason(String rejectionReason);

    void setPublishedAt(Instant publishedAt);

    void setPublishedByUserId(Integer publishedByUserId);

    void setPolitiquePubliqueId(Integer politiquePubliqueId);

    void setUpdatedAt(Instant updatedAt);

    void setDeletedAt(Instant deletedAt);

    Instant getCreatedAt();

    Instant getUpdatedAt();
}
