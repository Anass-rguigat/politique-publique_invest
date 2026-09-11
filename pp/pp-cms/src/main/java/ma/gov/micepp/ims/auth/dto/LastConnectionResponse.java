package ma.gov.micepp.ims.auth.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.Map;

@Getter
@Builder
public class LastConnectionResponse {

    private Map<String, Object> meta;
    private String timestamp;
}
