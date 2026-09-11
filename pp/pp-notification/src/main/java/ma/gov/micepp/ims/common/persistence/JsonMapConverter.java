package ma.gov.micepp.ims.common.persistence;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import java.util.HashMap;
import java.util.Map;

/**
 * Persists JSON documents as TEXT/LONGTEXT for MariaDB/MySQL compatibility
 * (avoids Hibernate {@code cast(? as json)} which older servers reject).
 */
@Converter
public class JsonMapConverter implements AttributeConverter<Map<String, Object>, String> {

    private static final ObjectMapper MAPPER = new ObjectMapper();
    private static final TypeReference<Map<String, Object>> MAP_TYPE = new TypeReference<>() {};

    @Override
    public String convertToDatabaseColumn(Map<String, Object> attribute) {
        if (attribute == null) {
            return null;
        }
        try {
            return MAPPER.writeValueAsString(attribute);
        } catch (Exception ex) {
            throw new IllegalArgumentException("Unable to serialize JSON map", ex);
        }
    }

    @Override
    public Map<String, Object> convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isBlank()) {
            return new HashMap<>();
        }
        try {
            Map<String, Object> value = MAPPER.readValue(dbData, MAP_TYPE);
            return value != null ? value : new HashMap<>();
        } catch (Exception ex) {
            throw new IllegalArgumentException("Unable to deserialize JSON map", ex);
        }
    }
}
