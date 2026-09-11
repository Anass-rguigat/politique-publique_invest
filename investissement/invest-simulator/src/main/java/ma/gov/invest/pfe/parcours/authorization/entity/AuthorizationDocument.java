package ma.gov.invest.pfe.parcours.authorization.entity;

import ma.gov.invest.pfe.parcours.document.entity.RequiredDocument;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "authorization_document")
@IdClass(AuthorizationDocumentId.class)
public class AuthorizationDocument {

    @Id
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "authorization_id")
    private AuthorizationEntity authorization;

    @Id
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "document_id")
    private RequiredDocument document;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    public AuthorizationEntity getAuthorization() {
        return authorization;
    }

    public void setAuthorization(AuthorizationEntity authorization) {
        this.authorization = authorization;
    }

    public RequiredDocument getDocument() {
        return document;
    }

    public void setDocument(RequiredDocument document) {
        this.document = document;
    }

    public int getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(int sortOrder) {
        this.sortOrder = sortOrder;
    }
}
