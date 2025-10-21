package com.example.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 복합 기본키: SaveTime + VesselID + No
 * - JPA 규약에 맞게 Serializable, equals/hashCode 포함
 * - Lombok으로 단순화
 */
@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
public class TelegraphId implements Serializable {

    @Column(name = "SaveTime", nullable = false)
    private LocalDateTime saveTime;

    @Column(name = "VesselID", nullable = false)
    private Integer vesselID;

    @Column(name = "No", nullable = false)
    private Byte no;
}
