package com.fastball.domain.stadium.entity;

import static com.querydsl.core.types.PathMetadataFactory.*;

import com.querydsl.core.types.dsl.*;

import com.querydsl.core.types.PathMetadata;
import javax.annotation.processing.Generated;
import com.querydsl.core.types.Path;
import com.querydsl.core.types.dsl.PathInits;


/**
 * QSeatPolicy is a Querydsl query type for SeatPolicy
 */
@Generated("com.querydsl.codegen.DefaultEntitySerializer")
public class QSeatPolicy extends EntityPathBase<SeatPolicy> {

    private static final long serialVersionUID = 1282374989L;

    private static final PathInits INITS = PathInits.DIRECT2;

    public static final QSeatPolicy seatPolicy = new QSeatPolicy("seatPolicy");

    public final com.fastball.global.common.entity.QBaseEntity _super = new com.fastball.global.common.entity.QBaseEntity(this);

    public final NumberPath<Integer> basePrice = createNumber("basePrice", Integer.class);

    //inherited
    public final DateTimePath<java.time.LocalDateTime> createdAt = _super.createdAt;

    public final NumberPath<Integer> endNumber = createNumber("endNumber", Integer.class);

    public final StringPath endRow = createString("endRow");

    public final StringPath grade = createString("grade");

    public final NumberPath<Long> id = createNumber("id", Long.class);

    public final QStadium stadium;

    public final NumberPath<Integer> startNumber = createNumber("startNumber", Integer.class);

    public final StringPath startRow = createString("startRow");

    //inherited
    public final DateTimePath<java.time.LocalDateTime> updatedAt = _super.updatedAt;

    public final StringPath zone = createString("zone");

    public QSeatPolicy(String variable) {
        this(SeatPolicy.class, forVariable(variable), INITS);
    }

    public QSeatPolicy(Path<? extends SeatPolicy> path) {
        this(path.getType(), path.getMetadata(), PathInits.getFor(path.getMetadata(), INITS));
    }

    public QSeatPolicy(PathMetadata metadata) {
        this(metadata, PathInits.getFor(metadata, INITS));
    }

    public QSeatPolicy(PathMetadata metadata, PathInits inits) {
        this(SeatPolicy.class, metadata, inits);
    }

    public QSeatPolicy(Class<? extends SeatPolicy> type, PathMetadata metadata, PathInits inits) {
        super(type, metadata, inits);
        this.stadium = inits.isInitialized("stadium") ? new QStadium(forProperty("stadium")) : null;
    }

}

