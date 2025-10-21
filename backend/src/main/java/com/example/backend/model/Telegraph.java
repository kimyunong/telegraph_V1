package com.example.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * dbo.TB_Telegraph 테이블 매핑 엔티티
 * - 복합키: TelegraphId (SaveTime, VesselID, No)
 * - Lombok으로 getter/setter 간소화
 * - 컬럼명 정확 매핑: _Order 등 특수 컬럼 주의
 */

@Entity
@Table(name = "TB_Telegraph", schema = "dbo")
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED) // JPA 규약: 기본 생성자는 protected
public class Telegraph {

    // ===== 복합키 =====
    @EmbeddedId
    @AttributeOverrides({
            @AttributeOverride(name = "saveTime", column = @Column(name = "SaveTime", nullable = false)),
            @AttributeOverride(name = "vesselID", column = @Column(name = "VesselID", nullable = false)),
            @AttributeOverride(name = "no",       column = @Column(name = "No",       nullable = false))
    })
    private TelegraphId id;

    // ===== 나머지 컬럼 =====
    @Column(name = "_Order")        // DB 컬럼명 그대로
    private Byte order;        // 예약어 (order → orderValue)

    @Column(name = "OrderSub")
    private Byte orderSub;

    @Column(name = "OrderLoc", length = 1)
    private String orderLoc;

    @Column(name = "Answer")
    private Byte answer;

    @Column(name = "AnswerSub")
    private Byte answerSub;

    @Column(name = "AnswerLoc", length = 1)
    private String answerLoc;

    // === 편의 getter (복합키 내부 필드 직접 접근용) ===
    public LocalDateTime getSaveTime() {
        return id != null ? id.getSaveTime() : null;
    }

    public Integer getVesselID() {
        return id != null ? id.getVesselID() : null;
    }

    public Byte getNo() {
        return id != null ? id.getNo() : null;
    }
}