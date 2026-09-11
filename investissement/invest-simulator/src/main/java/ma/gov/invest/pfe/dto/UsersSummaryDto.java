package ma.gov.invest.pfe.dto;

import java.util.Map;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class UsersSummaryDto {
    private long active;
    private long total;
    private Map<String, Long> byRole;
}
