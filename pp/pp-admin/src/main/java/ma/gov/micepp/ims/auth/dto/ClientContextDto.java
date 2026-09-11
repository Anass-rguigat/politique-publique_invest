package ma.gov.micepp.ims.auth.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ClientContextDto {

    @Size(max = 80)
    private String timezone;

    @Size(max = 300)
    private String languages;

    private Integer screenWidth;

    private Integer screenHeight;

    private Integer viewportWidth;

    private Integer viewportHeight;

    private Integer colorDepth;

    private Integer hardwareConcurrency;

    private Double deviceMemory;

    @Size(max = 120)
    private String platform;

    @Size(max = 2048)
    private String referrer;

    @Size(max = 32)
    @JsonProperty("connection_effective_type")
    private String connectionEffectiveType;
}
