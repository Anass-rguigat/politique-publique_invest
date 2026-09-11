package ma.gov.invest.pfe.parcours.authorization.entity;

import java.io.Serializable;
import java.util.Objects;

public class AuthorizationDocumentId implements Serializable {

    private Long authorization;
    private Long document;

    public AuthorizationDocumentId() {
    }

    public AuthorizationDocumentId(Long authorization, Long document) {
        this.authorization = authorization;
        this.document = document;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof AuthorizationDocumentId that)) {
            return false;
        }
        return Objects.equals(authorization, that.authorization) && Objects.equals(document, that.document);
    }

    @Override
    public int hashCode() {
        return Objects.hash(authorization, document);
    }
}
