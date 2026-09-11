package ma.gov.invest.pfe.dto;

import java.time.Instant;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class RecentActivityDto {
    private Long id;
    private String action;
    private String username;
    private String fullName;
    private Instant timestamp;
}
