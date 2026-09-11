package ma.gov.micepp.ims.cncpp.common;

import jakarta.persistence.EntityManager;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SubmissionPayloadPersistService {

    private final EntityManager entityManager;

    public SubmissionPayloadPersistService(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    @Transactional
    public void persist(CncppSubmissionView sub, Map<String, Object> payload) {
        Map<String, Object> copy = deepCopy(payload);
        if (!(copy.get("history") instanceof List<?>)) {
            copy.put("history", new ArrayList<>());
        }
        sub.setPayload(copy);
        entityManager.merge(sub);
        entityManager.flush();
    }

    private Map<String, Object> deepCopy(Map<String, Object> payload) {
        if (payload == null) {
            return new HashMap<>();
        }
        return new HashMap<>(payload);
    }
}
