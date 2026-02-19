package com.fastball.domain.booking.entity;

import static com.querydsl.core.types.PathMetadataFactory.*;

import com.querydsl.core.types.dsl.*;

import com.querydsl.core.types.PathMetadata;
import javax.annotation.processing.Generated;
import com.querydsl.core.types.Path;
import com.querydsl.core.types.dsl.PathInits;


/**
 * QBookingSeat is a Querydsl query type for BookingSeat
 */
@Generated("com.querydsl.codegen.DefaultEntitySerializer")
public class QBookingSeat extends EntityPathBase<BookingSeat> {

    private static final long serialVersionUID = -611322580L;

    private static final PathInits INITS = PathInits.DIRECT2;

    public static final QBookingSeat bookingSeat = new QBookingSeat("bookingSeat");

    public final com.fastball.global.common.entity.QBaseEntity _super = new com.fastball.global.common.entity.QBaseEntity(this);

    public final QBooking booking;

    //inherited
    public final DateTimePath<java.time.LocalDateTime> createdAt = _super.createdAt;

    public final QGameSeat gameSeat;

    public final NumberPath<Long> id = createNumber("id", Long.class);

    //inherited
    public final DateTimePath<java.time.LocalDateTime> updatedAt = _super.updatedAt;

    public QBookingSeat(String variable) {
        this(BookingSeat.class, forVariable(variable), INITS);
    }

    public QBookingSeat(Path<? extends BookingSeat> path) {
        this(path.getType(), path.getMetadata(), PathInits.getFor(path.getMetadata(), INITS));
    }

    public QBookingSeat(PathMetadata metadata) {
        this(metadata, PathInits.getFor(metadata, INITS));
    }

    public QBookingSeat(PathMetadata metadata, PathInits inits) {
        this(BookingSeat.class, metadata, inits);
    }

    public QBookingSeat(Class<? extends BookingSeat> type, PathMetadata metadata, PathInits inits) {
        super(type, metadata, inits);
        this.booking = inits.isInitialized("booking") ? new QBooking(forProperty("booking"), inits.get("booking")) : null;
        this.gameSeat = inits.isInitialized("gameSeat") ? new QGameSeat(forProperty("gameSeat"), inits.get("gameSeat")) : null;
    }

}

