package ma.gov.micepp.ims.common.enums;

public enum RoleName {
    ADMIN,
    CREATOR,
    VALIDATOR;

    public String value() {
        return name();
    }
}
