package ma.gov.micepp.ims.auth.exception;

public class SessionInvalidatedException extends RuntimeException {

    public SessionInvalidatedException() {
        super("Session invalidée ou expirée");
    }
}
