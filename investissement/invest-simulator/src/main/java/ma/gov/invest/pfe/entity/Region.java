package ma.gov.invest.pfe.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "region")
@Getter
@Setter
public class Region extends BaseEntity {
    @Column(nullable = false, length = 200)
    private String name;

    @Column(length = 200)
    private String slug;

    /** ISO-like code linking to TopoJSON feature id (e.g. MA-01). */
    @Column(name = "shape_iso", length = 20)
    private String shapeIso;

    /** Display number order on maps (1 = first label). */
    @Column(name = "map_order")
    private Integer mapOrder;

    /**
     * Optional GeoJSON geometry (Polygon / MultiPolygon) as JSON text.
     * When set, maps use this instead of the default TopoJSON shape.
     */
    @Lob
    @Column(name = "geometry_json", columnDefinition = "LONGTEXT")
    private String geometryJson;
}
